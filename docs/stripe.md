# Stripe: paso a modo live

Cobro en línea de /pricing con Stripe Checkout y avisos a Discord.
Código: `src/server/` (lógica), `api/` (Vercel Functions), `src/lib/checkout.ts`
(navegador). Este archivo no lleva secretos: los valores van en Vercel y en
`.env.local` (ignorado por git; plantilla en `.env.example`).

## 1. Variables de entorno

Vercel → proyecto → Settings → Environment Variables. En **Production** las
claves live; en **Preview** (y en `.env.local` para desarrollo) las de test.

| Variable | Qué es | Dónde se usa |
| --- | --- | --- |
| `STRIPE_SECRET_KEY` | Clave secreta (`sk_live_...` en Production, `sk_test_...` en Preview) | `/api/checkout`, `/api/stripe-webhook` |
| `STRIPE_WEBHOOK_SECRET` | Signing secret del endpoint de webhook (`whsec_...`), uno por endpoint y modo | `/api/stripe-webhook` |
| `DISCORD_WEBHOOK_URL` | Webhook del canal de Discord que recibe los avisos | `/api/stripe-webhook` |
| `VITE_STRIPE_PORTAL_URL` | Enlace público al portal de clientes (paso 5) | Navegador (pie de página y `/payment-received`) |
| `SITE_URL` | Opcional. Origen público para las URLs de regreso de Checkout (p. ej. `https://softrent.example`); sin ella se usa el de la petición | `/api/checkout` |

- Las variables sin `VITE_` solo existen en el servidor y nunca llegan al bundle.
- `VITE_STRIPE_PORTAL_URL` se incrusta al compilar: tras cambiarla hay que
  volver a desplegar. Si falta, `npm run build` avisa en la salida y el sitio
  sale sin enlace al portal.
- Sin `STRIPE_SECRET_KEY`, `/api/checkout` responde 503 («El pago en línea no
  está disponible…»); sin cualquiera de las tres del webhook, este responde 500.

## 2. `npm run stripe:setup` es solo para test

Crea (o reutiliza) los 3 productos y los 6 precios en modo **test** con la
clave de `.env.local`. Se niega a correr con una clave live. En live los
precios se crean a mano (paso 3).

## 3. Precios live

Dashboard en modo live → Product catalog. Un producto por plan y dos precios
recurrentes por producto, en **USD**, cada **1** mes o **1** año, con la
**lookup key** exacta (campo «Lookup key» en las opciones avanzadas del precio):

| Lookup key | Monto | Intervalo |
| --- | --- | --- |
| `softrent_arranque_mensual` | 78.00 USD | 1 mes |
| `softrent_arranque_anual` | 780.00 USD | 1 año |
| `softrent_crecimiento_mensual` | 129.00 USD | 1 mes |
| `softrent_crecimiento_anual` | 1290.00 USD | 1 año |
| `softrent_pro_mensual` | 259.00 USD | 1 mes |
| `softrent_pro_anual` | 2590.00 USD | 1 año |

- Los montos salen de `src/content/planes.ts` (anual = 10 meses). Si cambian
  ahí, cambian aquí: `/api/checkout` compara monto, moneda e intervalo del
  precio con `planes.ts` y responde 503 si no coinciden (el log de Vercel dice
  qué precio y qué difiere).
- Para cambiar un monto: crear un precio nuevo y pasarle la lookup key
  (Stripe la transfiere); el viejo queda para las suscripciones existentes.
  Esas suscripciones siguen con el precio viejo, que ya no tiene lookup key:
  en sus avisos de cobro fallido y cancelación el plan y el ciclo salen de la
  metadata que puso Checkout (el plan comprado, aunque luego lo hayan
  cambiado en el portal).
- No agregar otras monedas a estos precios (opciones de moneda /
  `currency_options`): solo USD. `/api/checkout` pide las monedas del precio
  y, si hay alguna distinta de USD, responde 503 y no abre Checkout (el log
  de Vercel dice qué monedas sobran).
- Checkout cobra siempre en USD: la sesión apaga Adaptive Pricing
  (`adaptive_pricing.enabled: false`), sea cual sea el ajuste del Dashboard.

## 4. Endpoint de webhook

Dashboard live → Developers → Webhooks → Add endpoint:

- URL: `https://<dominio>/api/stripe-webhook`
- Eventos (solo estos 3):
  - `checkout.session.completed`
  - `invoice.payment_failed`
  - `customer.subscription.deleted`
- Versión de API: la que fija el SDK (`stripe` 23.3.0 en `package.json`):
  **`2026-11-18.endive`**. En `invoice.payment_failed` el código vuelve a
  pedir con el SDK la factura (sin `expand`: Stripe admite como mucho 4
  niveles) solo para el id de la suscripción, y luego la suscripción, cuyo
  precio actual da el plan y el ciclo del aviso y cuya metadata da el nombre
  del negocio (y el plan si el precio no tiene lookup key). Aun así
  conviene que el endpoint use la misma versión.
- Copiar el signing secret (`whsec_...`) a `STRIPE_WEBHOOK_SECRET` en
  Production y volver a desplegar.

## 5. Portal de clientes

Dashboard live → Settings → Billing → Customer portal: activarlo, permitir
cancelar y actualizar la tarjeta (y, si se quiere, cambiar entre los 3
planes). Copiar el enlace de inicio de sesión
(`https://billing.stripe.com/p/login/...`) a `VITE_STRIPE_PORTAL_URL` y
volver a desplegar. El portal de test tiene su propio enlace.

## 6. Prueba local

1. `.env.local` con las claves de test y `npm run stripe:setup`.
2. `npm run dev` (sirve `/api/*` con las mismas funciones; puerto 5174,
   `server.port` en `vite.config.ts`).
3. En otra terminal, con el Stripe CLI:
   `stripe listen --forward-to localhost:5174/api/stripe-webhook`
   y copiar el `whsec_...` que imprime a `STRIPE_WEBHOOK_SECRET` en
   `.env.local` (reiniciar `npm run dev`).
4. Pagar un plan en `/pricing` con la tarjeta de prueba `4242 4242 4242 4242`
   y ver el aviso en Discord. `stripe trigger` manda eventos sin el plan de
   /pricing en la metadata: el webhook los ignora (200, `handled:false`).

## Pendiente

- **IVA**: los precios no incluyen ni calculan impuestos. Decidir antes de
  cobrar en live (Stripe Tax o precio con impuesto incluido) y ajustar los
  precios y Checkout.
