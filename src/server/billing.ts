/*
 * Catálogo de cobro en línea: qué planes se pagan con Stripe, en qué
 * ciclos y cuánto. Los montos salen de src/content/planes.ts (precioUsd)
 * y de la regla anual de src/lib/pricing.ts; aquí no se escribe ningún
 * precio. Los ids de planes pagos y los ciclos son de src/lib/paid-plans.ts.
 * Lo usan las funciones de api/ y scripts/stripe-setup.ts.
 *
 * Imports con extensión .js: así los resuelve Vercel al empaquetar las
 * funciones; en Node (tests, scripts) los traduce src/server/node-ts-resolve.mjs.
 */
import type Stripe from 'stripe'
import { planPorId } from '../content/planes.js'
import type { Plan } from '../content/types.js'
import { CICLOS, PAID_PLAN_IDS, type Ciclo, type PaidPlanId } from '../lib/paid-plans.js'
import { planPrice } from '../lib/pricing.js'
import { ConfigError } from './env.js'

/** Lookup key fija del precio en Stripe, p. ej. `softrent_pro_anual`. */
export function lookupKey(plan: PaidPlanId, ciclo: Ciclo): string {
  return `softrent_${plan}_${ciclo}`
}

/**
 * Inverso de lookupKey: el plan y el ciclo de un precio de /pricing, o null
 * si la lookup key no es de uno de los 6 precios (otro producto de la cuenta).
 */
export function parseLookupKey(key: string | null | undefined): { plan: PaidPlanId; ciclo: Ciclo } | null {
  if (!key) return null
  for (const plan of PAID_PLAN_IDS) {
    for (const ciclo of CICLOS) {
      if (lookupKey(plan, ciclo) === key) return { plan, ciclo }
    }
  }
  return null
}

/** Producto de Stripe de cada plan (uno por plan, con dos precios). */
export function productKey(plan: PaidPlanId): string {
  return `softrent_${plan}`
}

export type PlanPrice = {
  plan: PaidPlanId
  ciclo: Ciclo
  lookupKey: string
  productKey: string
  productName: string
  /** Monto por periodo en centavos de USD. */
  unitAmountCents: number
  interval: 'month' | 'year'
}

/**
 * Precio de un plan y ciclo. `findPlan` es src/content/planes.ts; los tests
 * pasan otro catálogo para probar las guardas.
 *
 * Stripe cobra en centavos enteros y planPrice redondea a dólares enteros,
 * así que un precioUsd con centavos (78.5) se cobraría distinto de lo que
 * muestra /pricing: se rechaza en vez de redondear en silencio.
 * Los errores son ConfigError: /api/checkout responde 503 (pago no configurado).
 */
export function planPriceFor(
  plan: PaidPlanId,
  ciclo: Ciclo,
  findPlan: (id: string) => Plan | undefined = planPorId,
): PlanPrice {
  const content = findPlan(plan)
  if (!content || content.precioUsd === undefined) {
    throw new ConfigError(`Plan ${plan} has no USD price in src/content/planes.ts`)
  }
  if (!Number.isSafeInteger(content.precioUsd)) {
    throw new ConfigError(
      `Plan ${plan} precioUsd ${content.precioUsd} in src/content/planes.ts is not a whole number of dollars; online billing does not round prices`,
    )
  }
  const price = planPrice(content, 'USD', ciclo === 'anual', null)
  if (!price || price.currency !== 'USD') {
    throw new ConfigError(`Plan ${plan} has no USD price in src/content/planes.ts`)
  }
  const amountUsd = ciclo === 'anual' ? price.yearly : price.monthly
  const unitAmountCents = amountUsd * 100
  if (!Number.isSafeInteger(unitAmountCents)) {
    throw new ConfigError(`Plan ${plan} (${ciclo}) amount ${amountUsd} USD is not a whole number of cents`)
  }
  return {
    plan,
    ciclo,
    lookupKey: lookupKey(plan, ciclo),
    productKey: productKey(plan),
    productName: `SoftRent ${content.nombre}`,
    unitAmountCents,
    interval: ciclo === 'anual' ? 'year' : 'month',
  }
}

/** Lo que se compara de un precio de Stripe (el resto del objeto no importa). */
export type StripePriceTerms = Pick<Stripe.Price, 'unit_amount' | 'currency' | 'recurring' | 'currency_options'>

/**
 * Monedas de currency_options distintas de USD, ordenadas. Stripe solo manda
 * currency_options si se pide con expand (`data.currency_options` en
 * prices.list, como /api/checkout); expandido incluye también la moneda
 * principal. Sin expand (scripts/stripe-setup.ts) no viene y el precio se
 * toma como solo USD.
 */
function nonUsdCurrencyOptions(price: StripePriceTerms): string[] {
  return Object.keys(price.currency_options ?? {})
    .filter((currency) => currency !== 'usd')
    .sort()
}

/**
 * true si el precio de Stripe cobra lo que dice src/content/planes.ts:
 * mismo monto en centavos, solo en USD, cada 1 mes o 1 año. Un precio con
 * otras monedas en currency_options no coincide: Checkout le cobraría al
 * cliente en su moneda local en vez de los dólares que muestra /pricing.
 * No compara el producto: en modo live los precios se crean en el
 * Dashboard, con ids de producto generados por Stripe
 * (scripts/stripe-setup.ts sí lo compara).
 */
export function priceMatchesPlan(price: StripePriceTerms, p: PlanPrice): boolean {
  return (
    price.unit_amount === p.unitAmountCents &&
    price.currency === 'usd' &&
    nonUsdCurrencyOptions(price).length === 0 &&
    price.recurring?.interval === p.interval &&
    price.recurring.interval_count === 1
  )
}

/**
 * Resumen de los términos de un precio para logs, p. ej. `25900 usd / 1 month`
 * o `25900 usd / 1 month, also in eur (currency_options)`.
 */
export function describePriceTerms(price: StripePriceTerms): string {
  const recurring = price.recurring ? `${price.recurring.interval_count} ${price.recurring.interval}` : 'one-time'
  const others = nonUsdCurrencyOptions(price)
  const currencies = others.length > 0 ? `, also in ${others.join(', ')} (currency_options)` : ''
  return `${price.unit_amount ?? 'null'} ${price.currency} / ${recurring}${currencies}`
}

/** Los 6 precios que deben existir en Stripe. */
export function allPlanPrices(): PlanPrice[] {
  return PAID_PLAN_IDS.flatMap((plan) => CICLOS.map((ciclo) => planPriceFor(plan, ciclo)))
}
