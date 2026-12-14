/*
 * Rutas de regreso de Stripe Checkout.
 *
 * Módulo puro y compartido (solo constantes, sin import.meta.env): lo usan
 * src/server/checkout.ts para success_url y cancel_url, y el sitio para la
 * ruta de /pago-recibido (src/routes.tsx, src/seo/site.ts) y el aviso de
 * pago cancelado en /precios (src/pages/public/Precios.tsx). Es el único
 * dueño de estos valores. No debe importar nada de src/server, para que ese
 * código no llegue al bundle del navegador.
 */

/** Segmento de la página a la que vuelve Checkout tras pagar (ruta hija de `/`). */
export const PAYMENT_RECEIVED_SEGMENT = 'pago-recibido'

/** Ruta absoluta de esa página. */
export const PAYMENT_RECEIVED_PATH = `/${PAYMENT_RECEIVED_SEGMENT}`

/** Query con que Checkout vuelve a /precios cuando el cliente cancela (`?pago=cancelado`). */
export const CHECKOUT_CANCELLED_PARAM = 'pago'
export const CHECKOUT_CANCELLED_VALUE = 'cancelado'
