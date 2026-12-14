import Stripe from 'stripe'

/*
 * Límites de red del SDK. Por defecto (stripe 23.x) cada petición espera
 * hasta 80 s y se reintenta 2 veces, también si vence el timeout, con
 * espera entre intentos (0,5 s el primer reintento). Así una llamada podía
 * tardar minutos y /api/checkout respondía después de que el navegador ya
 * se había rendido (CHECKOUT_TIMEOUT_MS en src/lib/checkout.ts).
 *
 * Con 4 s por intento y 1 reintento, una llamada tarda como máximo
 * 4 + 0,5 + 4 = 8,5 s, y las dos de /api/checkout en serie (buscar el
 * precio, crear la sesión) 17 s, por debajo de los 20 s del navegador:
 * el usuario recibe el 502 con su mensaje en vez de un corte de red.
 * tests/stripe-client.test.ts recalcula ese peor caso con las constantes
 * del SDK. El webhook usa el mismo cliente (su peor caso, con Discord, en
 * src/server/webhook.ts); si falla, responde 500 y Stripe reintenta el
 * evento.
 *
 * El timeout del SDK en Node es de inactividad del socket por intento
 * (req.setTimeout), no un límite total.
 */
export const STRIPE_TIMEOUT_MS = 4_000
export const STRIPE_MAX_NETWORK_RETRIES = 1

/** Cliente de Stripe del servidor. Usa la versión de API fijada por el SDK (package.json). */
export function createStripe(secretKey: string): Stripe {
  return new Stripe(secretKey, { timeout: STRIPE_TIMEOUT_MS, maxNetworkRetries: STRIPE_MAX_NETWORK_RETRIES })
}
