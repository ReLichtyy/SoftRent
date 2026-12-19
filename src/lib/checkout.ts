/*
 * Cliente del cobro en línea con Stripe.
 *
 *  - startCheckout: pide a POST /api/checkout (src/server/checkout.ts) la URL
 *    de Stripe Checkout para un plan, un ciclo y los servicios elegidos. El servidor busca el precio;
 *    el navegador nunca manda montos.
 *  - customerPortalUrl: enlace público al portal de clientes de Stripe
 *    (VITE_STRIPE_PORTAL_URL). Sin la variable, no hay enlace que mostrar.
 *
 * No importa nada de src/server: ese código no debe llegar al bundle.
 */
import type { Locale } from '../i18n/locale'
import type { Ciclo, PaidPlanId, ServiceId } from './paid-plans'

export const CHECKOUT_ENDPOINT = '/api/checkout'

/** Tiempo máximo de espera de la API antes de devolver el botón al usuario. */
export const CHECKOUT_TIMEOUT_MS = 20_000

export const CHECKOUT_CLIENT_MESSAGES = {
  es: {
    network: 'No pudimos conectar con el servidor de pagos. Revise su conexión e intente de nuevo.',
    unexpected: 'No pudimos abrir la página de pago. Intente de nuevo en unos minutos.',
  },
  en: {
    network: 'We couldn’t reach the payment server. Check your connection and try again.',
    unexpected: 'We couldn’t open the payment page. Please try again in a few minutes.',
  },
} as const satisfies Record<Locale, Record<string, string>>

/** El pago no pudo empezar. `message` está en el idioma del cliente y se puede mostrar tal cual. */
export class CheckoutError extends Error {
  readonly status: number | null
  constructor(message: string, status: number | null, options?: { cause?: unknown }) {
    super(message, options)
    this.name = 'CheckoutError'
    this.status = status
  }
}

export type CheckoutRequest = { plan: PaidPlanId; ciclo: Ciclo; locale: Locale; servicios: ServiceId[] }

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** Solo se redirige a una URL https absoluta (nunca javascript:, data:, etc.). */
function httpsUrl(value: unknown): string | null {
  if (typeof value !== 'string') return null
  try {
    const url = new URL(value)
    return url.protocol === 'https:' ? url.href : null
  } catch {
    return null
  }
}

/** Devuelve la URL de Stripe Checkout o lanza CheckoutError con un mensaje apto para mostrar. */
export async function startCheckout(input: CheckoutRequest): Promise<string> {
  const t = CHECKOUT_CLIENT_MESSAGES[input.locale]
  let response: Response
  try {
    response = await fetch(CHECKOUT_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ plan: input.plan, ciclo: input.ciclo, servicios: input.servicios, locale: input.locale }),
      signal: AbortSignal.timeout(CHECKOUT_TIMEOUT_MS),
    })
  } catch (error) {
    throw new CheckoutError(t.network, null, { cause: error })
  }

  let body: unknown
  try {
    body = await response.json()
  } catch (error) {
    throw new CheckoutError(t.unexpected, response.status, { cause: error })
  }

  if (!response.ok) {
    const serverMessage = isObject(body) && typeof body.error === 'string' ? body.error.trim() : ''
    throw new CheckoutError(serverMessage || t.unexpected, response.status, {
      cause: new Error(`POST ${CHECKOUT_ENDPOINT} failed with HTTP ${response.status}`),
    })
  }

  const url = isObject(body) ? httpsUrl(body.url) : null
  if (!url) {
    throw new CheckoutError(t.unexpected, response.status, {
      cause: new Error(`POST ${CHECKOUT_ENDPOINT} returned no https url`),
    })
  }
  return url
}

/** URL del portal si es https; cualquier otro valor no se muestra (y se avisa en consola). */
export function parsePortalUrl(value: string | undefined): string | null {
  const trimmed = value?.trim()
  if (!trimmed) return null
  const url = httpsUrl(trimmed)
  if (!url) console.warn('VITE_STRIPE_PORTAL_URL is not an absolute https URL; the portal link is hidden.')
  return url
}

/** Enlace al portal de clientes de Stripe, o null si VITE_STRIPE_PORTAL_URL no está definida. */
export function customerPortalUrl(): string | null {
  return parsePortalUrl(import.meta.env.VITE_STRIPE_PORTAL_URL)
}
