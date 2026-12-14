/*
 * POST /api/checkout: crea una sesión de Stripe Checkout para un plan.
 *
 * El navegador solo manda { plan, ciclo }. El precio se busca en Stripe por
 * su lookup key (creada con `npm run stripe:setup`); ningún monto viaja
 * desde el navegador ni se escribe aquí.
 *
 * Antes de abrir Checkout se compara el precio encontrado con
 * src/content/planes.ts (monto, solo USD sin otras monedas, mensual o anual):
 * si no coincide, se responde 503 en vez de cobrar un monto o una moneda
 * distintos de los que muestra /precios.
 *
 * Respuesta: 200 { url } con la URL de Checkout, o { error } con un mensaje
 * en español apto para mostrar (400 entrada inválida, 503 pago no
 * configurado, 502 Stripe falló).
 */
import type Stripe from 'stripe'
import { CHECKOUT_CANCELLED_PARAM, CHECKOUT_CANCELLED_VALUE, PAYMENT_RECEIVED_PATH } from '../lib/checkout-routes.js'
import { isCiclo, isPaidPlanId, type Ciclo, type PaidPlanId } from '../lib/paid-plans.js'
import { describePriceTerms, planPriceFor, priceMatchesPlan, type StripePriceTerms } from './billing.js'
import { ConfigError, requireEnv, type Env } from './env.js'
import { json, jsonError } from './http.js'

/** Clave del custom field de Checkout (Stripe solo acepta alfanuméricos). */
export const BUSINESS_NAME_FIELD = 'nombrenegocio'

/** Largo máximo del nombre del negocio en Checkout. */
export const BUSINESS_NAME_MAX_LENGTH = 100

export const CHECKOUT_MESSAGES = {
  invalidBody: 'Solicitud inválida: envíe el plan y el ciclo de pago.',
  customPlan: 'El plan A la medida se cotiza con nosotros; no se paga en línea.',
  invalidPlan: 'Plan no válido. Elija 1, 2 o 3 servicios.',
  invalidCiclo: 'Ciclo de pago no válido. Elija mensual o anual.',
  unavailable: 'El pago en línea no está disponible en este momento. Escríbanos y le ayudamos.',
  stripeFailed: 'No pudimos abrir la página de pago. Intente de nuevo en unos minutos.',
} as const

export type CheckoutInput = { plan: PaidPlanId; ciclo: Ciclo }

export function parseCheckoutInput(
  body: unknown,
): { ok: true; value: CheckoutInput } | { ok: false; error: string } {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    return { ok: false, error: CHECKOUT_MESSAGES.invalidBody }
  }
  const { plan, ciclo } = body as Record<string, unknown>
  if (plan === 'medida') return { ok: false, error: CHECKOUT_MESSAGES.customPlan }
  if (!isPaidPlanId(plan)) return { ok: false, error: CHECKOUT_MESSAGES.invalidPlan }
  if (!isCiclo(ciclo)) return { ok: false, error: CHECKOUT_MESSAGES.invalidCiclo }
  return { ok: true, value: { plan, ciclo } }
}

/** Origen del sitio para las URLs de regreso: SITE_URL si existe, si no el de la petición. */
export function siteOrigin(request: Request, env: Env): string {
  const configured = env.SITE_URL?.trim()
  if (!configured) return new URL(request.url).origin
  try {
    return new URL(configured).origin
  } catch {
    throw new ConfigError('SITE_URL is not a valid absolute URL')
  }
}

export function buildCheckoutSessionParams(args: CheckoutInput & {
  priceId: string
  origin: string
}): Stripe.Checkout.SessionCreateParams {
  const metadata = { plan: args.plan, ciclo: args.ciclo }
  return {
    mode: 'subscription',
    // Solo tarjeta: la copy de /precios dice "con tarjeta" y /pago-recibido
    // da el pago por hecho; un método diferido dejaría la sesión 'unpaid'.
    // Con la versión de API fijada por el SDK (stripe 23.x) el parámetro es
    // allowed_payment_method_types; payment_method_types ya no existe en Checkout.
    allowed_payment_method_types: ['card'],
    line_items: [{ price: args.priceId, quantity: 1 }],
    success_url: `${args.origin}${PAYMENT_RECEIVED_PATH}?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${args.origin}/precios?${CHECKOUT_CANCELLED_PARAM}=${CHECKOUT_CANCELLED_VALUE}#planes`,
    locale: 'es',
    // /precios dice "Se cobra en dólares": sin Adaptive Pricing Checkout no
    // ofrece pagar en la moneda local del cliente (por defecto sigue el
    // ajuste del Dashboard).
    adaptive_pricing: { enabled: false },
    // Stripe rotula el campo "Teléfono"; este texto, junto al botón de pago,
    // dice para qué se usa.
    phone_number_collection: { enabled: true },
    custom_text: {
      submit: { message: 'Le escribiremos por WhatsApp a este número para coordinar sus servicios.' },
    },
    custom_fields: [
      {
        key: BUSINESS_NAME_FIELD,
        label: { type: 'custom', custom: 'Nombre del negocio' },
        type: 'text',
        // Va a la metadata de la suscripción (máx. 500) y al aviso de Discord.
        text: { maximum_length: BUSINESS_NAME_MAX_LENGTH },
      },
    ],
    metadata,
    subscription_data: { metadata },
  }
}

/** Lo que este módulo usa del cliente de Stripe (los tests pasan un doble). */
export type CheckoutStripe = {
  prices: {
    list(params: Stripe.PriceListParams): Promise<{ data: Array<StripePriceTerms & { id: string }> }>
  }
  checkout: {
    sessions: {
      create(params: Stripe.Checkout.SessionCreateParams): Promise<{ url: string | null }>
    }
  }
}

export type CheckoutDeps = {
  env: Env
  stripe: (secretKey: string) => CheckoutStripe
}

export async function handleCheckout(request: Request, deps: CheckoutDeps): Promise<Response> {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return jsonError(400, CHECKOUT_MESSAGES.invalidBody)
  }
  const input = parseCheckoutInput(body)
  if (!input.ok) return jsonError(400, input.error)

  try {
    const stripe = deps.stripe(requireEnv(deps.env, 'STRIPE_SECRET_KEY'))
    const origin = siteOrigin(request, deps.env)
    const expected = planPriceFor(input.value.plan, input.value.ciclo)
    const key = expected.lookupKey
    // currency_options solo viene con expand; sin él, un precio con otras
    // monedas parecería solo USD y priceMatchesPlan no podría rechazarlo.
    const prices = await stripe.prices.list({
      lookup_keys: [key],
      active: true,
      limit: 1,
      expand: ['data.currency_options'],
    })
    const price = prices.data[0]
    if (!price) {
      throw new ConfigError(`No active Stripe price with lookup key ${key}; run npm run stripe:setup`)
    }
    if (!priceMatchesPlan(price, expected)) {
      throw new ConfigError(
        `Stripe price ${price.id} (lookup key ${key}) charges ${describePriceTerms(price)}, but src/content/planes.ts says ${expected.unitAmountCents} usd / 1 ${expected.interval}, USD only; fix the price in Stripe (test mode: npm run stripe:setup)`,
      )
    }
    const session = await stripe.checkout.sessions.create(
      buildCheckoutSessionParams({ ...input.value, priceId: price.id, origin }),
    )
    if (!session.url) throw new Error('Stripe returned a Checkout Session without url')
    return json({ url: session.url })
  } catch (error) {
    console.error('[api/checkout]', error)
    return error instanceof ConfigError
      ? jsonError(503, CHECKOUT_MESSAGES.unavailable)
      : jsonError(502, CHECKOUT_MESSAGES.stripeFailed)
  }
}
