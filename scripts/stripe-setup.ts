/*
 * Creates (or finds) the Stripe products and the 6 subscription prices of
 * the paid plans, in TEST mode only. Idempotent: safe to run again.
 *
 *   npm run stripe:setup        (reads STRIPE_SECRET_KEY from .env.local)
 *
 * - One product per plan, with a fixed id (`softrent_<plan>`).
 * - One price per plan and billing cycle, found by its lookup key
 *   (`softrent_<plan>_<mensual|anual>`), which is what /api/checkout uses.
 * - Amounts come from src/content/planes.ts via src/server/billing.ts. If a
 *   price in Stripe no longer matches, a new price takes over the lookup key
 *   (`transfer_lookup_key`); the old one stays for existing subscriptions.
 */
import Stripe from 'stripe'
import { allPlanPrices, priceMatchesPlan, type PlanPrice } from '../src/server/billing.ts'
import { requireEnv } from '../src/server/env.ts'

const secretKey = requireEnv(process.env, 'STRIPE_SECRET_KEY')
if (!secretKey.startsWith('sk_test_') && !secretKey.startsWith('rk_test_')) {
  console.error('Refusing to run: STRIPE_SECRET_KEY is not a test-mode key (sk_test_ / rk_test_).')
  process.exit(1)
}
const stripe = new Stripe(secretKey)

function describe(p: PlanPrice): string {
  return `${(p.unitAmountCents / 100).toFixed(2)} USD/${p.interval}`
}

async function ensureProduct(p: PlanPrice): Promise<void> {
  try {
    const product = await stripe.products.retrieve(p.productKey)
    console.log(`found   product ${product.id} (${product.name})`)
  } catch (error) {
    if (!(error instanceof Stripe.errors.StripeInvalidRequestError) || error.statusCode !== 404) throw error
    const product = await stripe.products.create({ id: p.productKey, name: p.productName })
    console.log(`created product ${product.id} (${product.name})`)
  }
}

/** Same terms as /api/checkout checks, plus the product this script creates. */
function matches(price: Stripe.Price, p: PlanPrice): boolean {
  return priceMatchesPlan(price, p) && price.product === p.productKey
}

async function ensurePrice(p: PlanPrice): Promise<void> {
  const existing = (await stripe.prices.list({ lookup_keys: [p.lookupKey], active: true, limit: 1 })).data[0]
  if (existing && matches(existing, p)) {
    console.log(`found   price   ${p.lookupKey} (${existing.id}) ${describe(p)}`)
    return
  }
  const created = await stripe.prices.create({
    product: p.productKey,
    currency: 'usd',
    unit_amount: p.unitAmountCents,
    recurring: { interval: p.interval },
    lookup_key: p.lookupKey,
    transfer_lookup_key: true,
    metadata: { plan: p.plan, ciclo: p.ciclo },
  })
  const action = existing ? `replaced ${existing.id}, now` : 'created'
  console.log(`${action} price ${p.lookupKey} (${created.id}) ${describe(p)}`)
}

try {
  const prices = allPlanPrices()
  for (const p of prices.filter((x) => x.ciclo === 'mensual')) await ensureProduct(p)
  for (const p of prices) await ensurePrice(p)
  console.log('Stripe test catalog ready.')
} catch (error) {
  console.error('stripe-setup failed:', error instanceof Error ? error.message : error)
  process.exitCode = 1
}
