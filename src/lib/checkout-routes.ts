/*
 * Rutas de regreso de Stripe Checkout.
 *
 * Módulo puro y compartido (solo constantes, sin import.meta.env): lo usan
 * src/server/checkout.ts para success_url y cancel_url, y el sitio para la
 * ruta de /payment-received (src/routes.tsx, src/seo/site.ts) y el aviso de
 * pago cancelado en /pricing (src/pages/public/Precios.tsx). Es el único
 * dueño de estos valores. No debe importar nada de src/server, para que ese
 * código no llegue al bundle del navegador.
 *
 * Las rutas son las mismas en los dos idiomas: el inglés lleva el prefijo
 * /en (src/i18n/locale.ts).
 */
// .js: src/server lo carga con Node (node-ts-resolve.mjs), que no resuelve rutas sin extensión.
import { localize, type Locale } from '../i18n/locale.js'

/** Segmento de la página a la que vuelve Checkout tras pagar (ruta hija de `/` y de `/en`). */
export const PAYMENT_RECEIVED_SEGMENT = 'payment-received'

/** Ruta absoluta de esa página en español (raíz). */
export const PAYMENT_RECEIVED_PATH = `/${PAYMENT_RECEIVED_SEGMENT}`

/** Página de precios, de donde sale y adonde vuelve Checkout si se cancela. */
export const PRICING_PATH = '/pricing'

/** Query con que Checkout vuelve a /pricing cuando el cliente cancela (`?checkout=cancelled`). */
export const CHECKOUT_CANCELLED_PARAM = 'checkout'
export const CHECKOUT_CANCELLED_VALUE = 'cancelled'

/** success_url de Checkout en el idioma del cliente (sin el session_id). */
export function paymentReceivedPath(locale: Locale): string {
  return localize(PAYMENT_RECEIVED_PATH, locale)
}

/** cancel_url de Checkout en el idioma del cliente: vuelve a los planes. */
export function checkoutCancelledPath(locale: Locale): string {
  return `${localize(PRICING_PATH, locale)}?${CHECKOUT_CANCELLED_PARAM}=${CHECKOUT_CANCELLED_VALUE}#planes`
}
