/*
 * POST /api/stripe-webhook: recibe eventos de Stripe, verifica la firma
 * sobre el body crudo y avisa al canal de Discord.
 *
 * Eventos manejados:
 *  - checkout.session.completed    -> pago nuevo (guarda el nombre del
 *    negocio en la metadata de la suscripción para los avisos posteriores).
 *    Con payment_status 'unpaid' no se avisa (solo console.warn): Checkout
 *    solo acepta tarjeta, así que no debería pasar, y nunca se anuncia un
 *    pago que no entró.
 *  - invoice.payment_failed        -> cobro fallido. Stripe reintenta el
 *    cobro y manda un evento por intento; cada uno se avisa con el id de la
 *    factura y su número de intento (attempt_count del evento). El primer
 *    cobro de una suscripción (billing_reason subscription_create) no se
 *    avisa: el cliente ve el rechazo en Checkout.
 *  - customer.subscription.deleted -> cancelación. Una suscripción que
 *    nunca se pagó (status incomplete_expired) no se avisa.
 * Cualquier otro evento responde 200 sin hacer nada.
 *
 * Plan y ciclo de los avisos de cobro fallido y cancelación: salen del
 * precio actual de la suscripción (su lookup key, `softrent_<plan>_<ciclo>`,
 * ver src/server/billing.ts), porque el cliente puede cambiar de plan en el
 * portal y la metadata de la suscripción se queda con el de Checkout. Sin
 * lookup key (un precio viejo que la cedió) se usa la metadata de la
 * suscripción. El nombre del negocio sale siempre de la metadata de la
 * suscripción (subscriptionPlan). En el cobro fallido la factura solo da el
 * id de la suscripción, que se pide aparte (no se expande la factura: Stripe
 * admite como mucho 4 niveles de expand y el precio de una línea está a 5);
 * así una factura de solo prorrateo tampoco muestra el plan anterior, y la
 * copia de la metadata que guarda la factura no se usa.
 *
 * La cuenta de Stripe puede tener otros productos: un evento de esos tipos
 * cuyo precio (o, sin lookup key, metadata.plan) no es de un plan pago de
 * /pricing se ignora (200, handled:false, console.warn), sin Discord ni
 * efectos. Igual un cobro fallido de una factura sin suscripción.
 *
 * Si Stripe o Discord fallan (o Discord tarda más de DISCORD_TIMEOUT_MS) se
 * responde 500 para que Stripe reintente.
 *
 * Tiempo: cada evento hace en serie como mucho 2 llamadas a Stripe (cobro
 * fallido: la factura y la suscripción; los otros, 1) y luego Discord. Con
 * los límites de src/server/stripe-client.ts (8,5 s por llamada en el peor
 * caso) y DISCORD_TIMEOUT_MS, el peor caso es 2 × 8,5 + 5 = 22 s.
 * Salvedad: el timeout del SDK en Node es de inactividad del socket por
 * intento (req.setTimeout), no un límite total, así que una respuesta de
 * Stripe que llega lenta pero sin pausas de 4 s puede pasar de ese peor caso
 * (ver src/server/stripe-client.ts). DISCORD_TIMEOUT_MS sí es total.
 *
 * Duplicados: Stripe entrega cada evento al menos una vez y aquí no hay base
 * de datos, así que un mismo evento puede avisarse dos veces. Cada aviso
 * lleva el id del evento al final para reconocerlos.
 */
import type Stripe from 'stripe'
import { isPaidPlanId } from '../lib/paid-plans.js'
import { parseLookupKey } from './billing.js'
import { BUSINESS_NAME_FIELD, SERVICES_METADATA } from './checkout.js'
import { requireEnv, type Env } from './env.js'
import { json, jsonError } from './http.js'

/** Clave de metadata de la suscripción donde queda el nombre del negocio. */
export const BUSINESS_NAME_METADATA = 'nombre_negocio'

export type NotificationKind = 'pago_nuevo' | 'cobro_fallido' | 'cancelacion'

export type Notification = {
  kind: NotificationKind
  /** Id del evento de Stripe (evt_...), para reconocer avisos duplicados. */
  eventId: string
  plan: string | null
  ciclo: string | null
  amountCents: number | null
  currency: string | null
  businessName: string | null
  /** Servicios elegidos en /pricing (ids separados por coma, metadata `servicios`). */
  services: string | null
  phone: string | null
  email: string | null
  /** Solo en cobro_fallido: la factura y el número de intento de cobro (attempt_count). */
  invoice: { id: string; attempt: number | null } | null
}

const TITLES: Record<NotificationKind, string> = {
  pago_nuevo: 'Pago nuevo',
  cobro_fallido: 'Cobro fallido',
  cancelacion: 'Suscripción cancelada',
}

const MISSING = '(sin dato)'

/** Tiempo máximo de espera del webhook de Discord antes de abortar (y responder 500). */
export const DISCORD_TIMEOUT_MS = 5_000

/** Largo máximo de `content` en un mensaje de Discord. */
export const DISCORD_CONTENT_MAX = 2_000

/*
 * Caracteres con significado en el markdown de Discord: énfasis, código,
 * spoiler, cita, encabezado/subtexto, listas, enlaces con máscara
 * `[texto](url)`, `<...>` (menciones, timestamps, enlaces) y `:` (emojis y
 * el `https:` de los enlaces automáticos). Discord muestra `\x` como `x`.
 */
const DISCORD_MARKDOWN = /[\\*_~`|<>[\]()#:-]/g
/*
 * Controles (\p{Cc}: \n, \r, \t...), separadores de línea y párrafo Unicode
 * (\p{Zl}, \p{Zp}: U+2028, U+2029) y los caracteres de formato invisibles
 * que pueden ocultar o reordenar texto: marcas y overrides bidi (U+061C,
 * U+200E, U+200F, U+202A-U+202E, U+2066-U+2069, como U+202E, que invierte
 * cómo se lee el resto de la línea), espacio de ancho cero (U+200B), word
 * joiner (U+2060) y BOM (U+FEFF). No se usa todo \p{Cf}: incluye el ZWJ
 * (U+200D) y el ZWNJ (U+200C), que unen emojis compuestos (👩‍🍳) y forman
 * texto en algunos alfabetos; se conservan.
 */
const CONTROL_CHARS = /[\p{Cc}\p{Zl}\p{Zp}\u061C\u200B\u200E\u200F\u202A-\u202E\u2060\u2066-\u2069\uFEFF]+/gu

/**
 * Texto que viene del cliente o de Stripe, mostrado tal cual en Discord: sin
 * saltos de línea ni caracteres invisibles (no puede abrir líneas nuevas,
 * encabezados ni invertir el texto) y con el markdown escapado (un
 * `[Ver factura](https://...)` queda como texto).
 */
export function escapeDiscordMarkdown(value: string): string {
  return value.replace(CONTROL_CHARS, ' ').replace(DISCORD_MARKDOWN, '\\$&')
}

function field(value: string | null): string {
  return value === null ? MISSING : escapeDiscordMarkdown(value)
}

/**
 * Id de Stripe (`evt_...`, `in_...`) en código inline, sin escapar, si tiene
 * la forma esperada: dentro de `...` no hay markdown y se copia limpio.
 * Si no, se escapa como cualquier texto.
 */
function stripeId(value: string, shape: RegExp): string {
  return shape.test(value) ? `\`${value}\`` : escapeDiscordMarkdown(value)
}

const EVENT_ID = /^evt_[A-Za-z0-9]+$/
const INVOICE_ID = /^in_[A-Za-z0-9]+$/

function formatAttempt(attempt: number | null): string {
  return attempt !== null && Number.isSafeInteger(attempt) && attempt > 0 ? String(attempt) : MISSING
}

function formatAmount(cents: number | null, currency: string | null): string {
  if (cents === null) return MISSING
  return `${(cents / 100).toFixed(2)} ${escapeDiscordMarkdown((currency ?? '').toUpperCase())}`.trim()
}

const ELLIPSIS = '…'

/** Barras invertidas seguidas al final de `text`. */
function trailingBackslashes(text: string): number {
  let count = 0
  while (count < text.length && text[text.length - 1 - count] === '\\') count++
  return count
}

/** Posiciones de los backticks sin escapar: solo los pares que pone stripeId. */
function unescapedBackticks(text: string): number[] {
  const positions: number[] = []
  for (let i = 0; i < text.length; i++) {
    if (text[i] === '\\') i++
    else if (text[i] === '`') positions.push(i)
  }
  return positions
}

/**
 * Corta `head` a `max` unidades UTF-16 sin dejar a medias un par sustituto
 * (emoji), un escape `\x` ni un id en código inline.
 */
function cutSafely(head: string, max: number): string {
  let cut = head.slice(0, max)
  if (/[\uD800-\uDBFF]$/.test(cut)) cut = cut.slice(0, -1)
  if (trailingBackslashes(cut) % 2 === 1) cut = cut.slice(0, -1)
  const ticks = unescapedBackticks(cut)
  if (ticks.length % 2 === 1) cut = cut.slice(0, ticks[ticks.length - 1])
  return cut
}

/**
 * Ajusta el mensaje al largo máximo de Discord. La última línea (el id del
 * evento) se conserva entera; lo anterior se corta y termina en `…`.
 * Se cuenta en unidades UTF-16, que nunca son menos que los caracteres
 * que cuenta Discord.
 */
function fitDiscordLimit(lines: string[]): string {
  const content = lines.join('\n')
  if (content.length <= DISCORD_CONTENT_MAX) return content
  const tail = `\n${lines[lines.length - 1]}`
  const head = lines.slice(0, -1).join('\n')
  return `${cutSafely(head, DISCORD_CONTENT_MAX - tail.length - ELLIPSIS.length)}${ELLIPSIS}${tail}`
}

/** Texto del mensaje de Discord (puro, sin red), de DISCORD_CONTENT_MAX caracteres como máximo. */
export function discordContent(n: Notification): string {
  return fitDiscordLimit([
    `**${TITLES[n.kind]}** · SoftRent`,
    `Plan: ${field(n.plan)} (${field(n.ciclo)})`,
    `Servicios: ${field(n.services?.split(',').join(', ') ?? null)}`,
    `Monto: ${formatAmount(n.amountCents, n.currency)}`,
    ...(n.invoice ? [`Factura: ${stripeId(n.invoice.id, INVOICE_ID)} · Intento ${formatAttempt(n.invoice.attempt)}`] : []),
    `Negocio: ${field(n.businessName)}`,
    `WhatsApp: ${field(n.phone)}`,
    `Correo: ${field(n.email)}`,
    `-# Evento ${stripeId(n.eventId, EVENT_ID)}`,
  ])
}

/** Body para el webhook de Discord. Sin menciones: el nombre del negocio lo escribe el cliente. */
export function discordPayload(n: Notification) {
  return { content: discordContent(n), allowed_mentions: { parse: [] as string[] } }
}

export async function sendDiscord(
  webhookUrl: string,
  n: Notification,
  fetchImpl: typeof fetch,
  timeoutMs = DISCORD_TIMEOUT_MS,
): Promise<void> {
  // El timeout también corta la lectura del body; al vencer, fetch rechaza
  // con TimeoutError y el handler responde 500.
  const response = await fetchImpl(webhookUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(discordPayload(n)),
    signal: AbortSignal.timeout(timeoutMs),
  })
  if (!response.ok) {
    const detail = await response.text().catch(() => '')
    throw new Error(`Discord webhook responded ${response.status}: ${detail.slice(0, 300)}`)
  }
}

/** Lo que este módulo usa del cliente de Stripe (los tests pasan un doble). */
export type WebhookStripe = {
  webhooks: Pick<Stripe['webhooks'], 'constructEventAsync'>
  subscriptions: {
    update(id: string, params: Stripe.SubscriptionUpdateParams): Promise<unknown>
    retrieve(id: string): Promise<Stripe.Subscription>
  }
  customers: {
    retrieve(id: string): Promise<Stripe.Customer | Stripe.DeletedCustomer>
  }
  invoices: {
    retrieve(id: string): Promise<Stripe.Invoice>
  }
}

function idOf(value: string | { id: string } | null): string | null {
  if (value === null) return null
  return typeof value === 'string' ? value : value.id
}

function meta(metadata: Stripe.Metadata | null | undefined, key: string): string | null {
  return metadata?.[key] || null
}

type PlanCiclo = { plan: string; ciclo: string | null }

/**
 * Plan y ciclo del objeto si viene de /pricing; si no, null y aviso en consola.
 * Con lookup key manda el precio (src/server/billing.ts); sin ella, la metadata.
 */
function pricingPagePlan(
  event: Stripe.Event,
  objectId: string,
  priceLookupKey: string | null | undefined,
  metadata: Stripe.Metadata | null | undefined,
): PlanCiclo | null {
  if (priceLookupKey) {
    const fromPrice = parseLookupKey(priceLookupKey)
    if (fromPrice) return fromPrice
    console.warn(
      `[api/stripe-webhook] ignoring ${event.type} ${event.id} for ${objectId}: price lookup key ${priceLookupKey} is not a /pricing price`,
    )
    return null
  }
  const plan = meta(metadata, 'plan')
  if (isPaidPlanId(plan)) return { plan, ciclo: meta(metadata, 'ciclo') }
  console.warn(
    `[api/stripe-webhook] ignoring ${event.type} ${event.id} for ${objectId}: metadata.plan is not a /pricing plan`,
  )
  return null
}

type SubscriptionPlan = PlanCiclo & {
  /** Precio actual de la suscripción, o null si no tiene items. */
  price: Stripe.Price | null
  businessName: string | null
  services: string | null
}

/**
 * Lo que los avisos de cobro fallido y cancelación leen de la suscripción, o
 * null si no es de /pricing (con aviso en consola, a nombre de `objectId`).
 * - Precio: el de su único item (Checkout crea una línea; el portal la
 *   cambia de precio, no agrega otra).
 * - Plan y ciclo: la lookup key de ese precio; sin ella, la metadata de la
 *   suscripción (pricingPagePlan).
 * - Nombre del negocio: la metadata de la suscripción, donde lo guarda
 *   checkout.session.completed.
 * - Servicios: la metadata de la suscripción, donde los pone /api/checkout.
 * Es la suscripción actual, nunca la copia de su metadata en una factura.
 */
function subscriptionPlan(
  event: Stripe.Event,
  objectId: string,
  subscription: Stripe.Subscription,
): SubscriptionPlan | null {
  const price = subscription.items.data[0]?.price ?? null
  const planCiclo = pricingPagePlan(event, objectId, price?.lookup_key, subscription.metadata)
  if (!planCiclo) return null
  return {
    ...planCiclo,
    price,
    businessName: meta(subscription.metadata, BUSINESS_NAME_METADATA),
    services: meta(subscription.metadata, SERVICES_METADATA),
  }
}

function ignored(event: Stripe.Event, objectId: string, reason: string): null {
  console.warn(`[api/stripe-webhook] ignoring ${event.type} ${event.id} for ${objectId}: ${reason}`)
  return null
}

/**
 * Convierte un evento en el aviso a mandar, con los efectos que necesita
 * (guardar el nombre del negocio, leer el customer). null = evento ignorado.
 */
export async function notificationForEvent(
  event: Stripe.Event,
  stripe: WebhookStripe,
): Promise<Notification | null> {
  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object
      // Sin precio a mano (las líneas no vienen en el evento): la metadata
      // la puso /api/checkout con el mismo plan y ciclo del precio cobrado.
      const planCiclo = pricingPagePlan(event, session.id, null, session.metadata)
      if (!planCiclo) return null
      if (session.payment_status === 'unpaid') {
        console.warn(`[api/stripe-webhook] ${event.id}: Checkout Session ${session.id} completed unpaid; not announced`)
        return null
      }
      const businessName =
        session.custom_fields.find((f) => f.key === BUSINESS_NAME_FIELD)?.text?.value?.trim() || null
      const subscriptionId = idOf(session.subscription)
      if (subscriptionId && businessName) {
        await stripe.subscriptions.update(subscriptionId, {
          metadata: { [BUSINESS_NAME_METADATA]: businessName },
        })
      }
      return {
        kind: 'pago_nuevo',
        eventId: event.id,
        plan: planCiclo.plan,
        ciclo: planCiclo.ciclo,
        amountCents: session.amount_total,
        currency: session.currency,
        businessName,
        services: meta(session.metadata, SERVICES_METADATA),
        phone: session.customer_details?.phone ?? null,
        email: session.customer_details?.email ?? null,
        invoice: null,
      }
    }
    case 'invoice.payment_failed': {
      // Del evento, los campos que existen en toda versión de API: el número
      // de intento y el monto son los de este evento (la factura re-pedida
      // puede ir ya por un intento posterior).
      const failed = event.data.object
      if (failed.billing_reason === 'subscription_create') {
        return ignored(event, failed.id, 'first charge of a new subscription; the customer sees the decline in Checkout')
      }
      // El payload trae la versión de API del endpoint del webhook; con una
      // anterior a 2025-03-31 no existe invoice.parent. Se vuelve a pedir la
      // factura con el SDK (versión fijada en package.json), sin expand, solo
      // para el id de la suscripción.
      const invoice = await stripe.invoices.retrieve(failed.id)
      const subscriptionId = idOf(invoice.parent?.subscription_details?.subscription ?? null)
      if (!subscriptionId) return ignored(event, failed.id, 'invoice has no subscription')
      // Plan, ciclo y nombre del negocio: de la suscripción actual, no de la
      // factura (sus líneas de solo prorrateo traerían el precio anterior y
      // su copia de la metadata es la del momento en que se finalizó).
      const subscription = await stripe.subscriptions.retrieve(subscriptionId)
      const plan = subscriptionPlan(event, failed.id, subscription)
      if (!plan) return null
      return {
        kind: 'cobro_fallido',
        eventId: event.id,
        plan: plan.plan,
        ciclo: plan.ciclo,
        amountCents: failed.amount_due,
        currency: failed.currency,
        businessName: plan.businessName,
        services: plan.services,
        phone: failed.customer_phone,
        email: failed.customer_email,
        invoice: { id: failed.id, attempt: failed.attempt_count },
      }
    }
    case 'customer.subscription.deleted': {
      const subscription = event.data.object
      if (subscription.status === 'incomplete_expired') {
        return ignored(event, subscription.id, 'subscription was never paid (incomplete_expired)')
      }
      const plan = subscriptionPlan(event, subscription.id, subscription)
      if (!plan) return null
      const customerId = idOf(subscription.customer)
      const customer = customerId ? await stripe.customers.retrieve(customerId) : null
      const contact = customer && !customer.deleted ? customer : null
      return {
        kind: 'cancelacion',
        eventId: event.id,
        plan: plan.plan,
        ciclo: plan.ciclo,
        amountCents: plan.price?.unit_amount ?? null,
        currency: subscription.currency,
        businessName: plan.businessName,
        services: plan.services,
        // Customer borrado (deleted: true): sin teléfono ni correo, se avisa con (sin dato).
        phone: contact?.phone ?? null,
        email: contact?.email ?? null,
        invoice: null,
      }
    }
    default:
      return null
  }
}

export type WebhookDeps = {
  env: Env
  stripe: (secretKey: string) => WebhookStripe
  fetch: typeof fetch
}

export async function handleStripeWebhook(request: Request, deps: WebhookDeps): Promise<Response> {
  let stripe: WebhookStripe
  let webhookSecret: string
  let discordUrl: string
  try {
    stripe = deps.stripe(requireEnv(deps.env, 'STRIPE_SECRET_KEY'))
    webhookSecret = requireEnv(deps.env, 'STRIPE_WEBHOOK_SECRET')
    discordUrl = requireEnv(deps.env, 'DISCORD_WEBHOOK_URL')
  } catch (error) {
    console.error('[api/stripe-webhook]', error)
    return jsonError(500, 'Webhook no configurado.')
  }

  const signature = request.headers.get('stripe-signature')
  if (!signature) return jsonError(400, 'Falta la firma de Stripe.')
  const rawBody = await request.text()

  let event: Stripe.Event
  try {
    event = await stripe.webhooks.constructEventAsync(rawBody, signature, webhookSecret)
  } catch (error) {
    console.warn('[api/stripe-webhook] invalid signature:', error instanceof Error ? error.message : error)
    return jsonError(400, 'Firma de Stripe no válida.')
  }

  try {
    const notification = await notificationForEvent(event, stripe)
    if (!notification) return json({ received: true, handled: false })
    await sendDiscord(discordUrl, notification, deps.fetch)
    return json({ received: true, handled: true })
  } catch (error) {
    console.error(`[api/stripe-webhook] failed to handle ${event.type} ${event.id}`, error)
    return jsonError(500, 'No se pudo procesar el evento.')
  }
}
