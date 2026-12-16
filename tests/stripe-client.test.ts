import { test } from 'node:test'
import assert from 'node:assert/strict'
import type Stripe from 'stripe'
import { planPorId } from '../src/content/planes.ts'
import { CHECKOUT_TIMEOUT_MS } from '../src/lib/checkout.ts'
import { SERVICE_IDS } from '../src/lib/paid-plans.ts'
import { allPlanPrices } from '../src/server/billing.ts'
import { handleCheckout, type CheckoutStripe } from '../src/server/checkout.ts'
import { STRIPE_MAX_NETWORK_RETRIES, STRIPE_TIMEOUT_MS, createStripe } from '../src/server/stripe-client.ts'

/** Time left for the function cold start and the network between the browser and Vercel. */
const MARGIN_MS = 2_500

test('Stripe client: 4 s per attempt and 1 retry (SDK defaults are 80 s and 2 retries)', () => {
  assert.equal(STRIPE_TIMEOUT_MS, 4_000)
  assert.equal(STRIPE_MAX_NETWORK_RETRIES, 1)
  // No request is made: the client is only built and its configured options read back.
  const client = createStripe('sk_test_x')
  assert.equal(client.getApiField('timeout'), STRIPE_TIMEOUT_MS)
  assert.equal(client.getMaxNetworkRetries(), STRIPE_MAX_NETWORK_RETRIES)
})

/** Stripe calls /api/checkout makes in series on success, counted by running the real handler. */
async function checkoutStripeCalls(): Promise<number> {
  let calls = 0
  const p = allPlanPrices()[0]
  const stripe: CheckoutStripe = {
    prices: {
      list: async () => {
        calls++
        const recurring = { interval: p.interval, interval_count: 1 } as Stripe.Price.Recurring
        return { data: [{ id: 'price_1', unit_amount: p.unitAmountCents, currency: 'usd', recurring }] }
      },
    },
    checkout: { sessions: { create: async () => (calls++, { url: 'https://checkout.stripe.test/c/pay/cs_1' }) } },
  }
  const res = await handleCheckout(
    new Request('https://softrent.test/api/checkout', { method: 'POST', body: JSON.stringify({ plan: p.plan, ciclo: p.ciclo, servicios: SERVICE_IDS.slice(0, planPorId(p.plan)?.servicios) }) }),
    { env: { STRIPE_SECRET_KEY: 'sk_test_x' }, stripe: () => stripe },
  )
  assert.equal(res.status, 200)
  return calls
}

test('Stripe client: worst case of /api/checkout stays under the browser timeout', async () => {
  const client = createStripe('sk_test_x')
  const timeout = client.getApiField('timeout')
  const retries = client.getMaxNetworkRetries()
  // Backoff of stripe 23.x (RequestSender._getSleepTimeInMS): before retry n (n = 0, 1, ...) it sleeps
  // at most max(initial, min(initial * 2^(n - 1), max)) seconds (jitter only lowers it).
  const initial = client.getInitialNetworkRetryDelay()
  const maxDelay = client.getMaxNetworkRetryDelay()
  const sleepMs = (n: number) => Math.max(initial, Math.min(initial * 2 ** (n - 1), maxDelay)) * 1000
  // A timed-out attempt is retried like a network error; a closed connection gets one retry even
  // with maxNetworkRetries 0, so at least one retry is always possible.
  const attempts = Math.max(retries, 1) + 1
  const perCall = attempts * timeout + Array.from({ length: attempts - 1 }, (_, n) => sleepMs(n)).reduce((a, b) => a + b, 0)
  const calls = await checkoutStripeCalls()
  assert.equal(calls, 2)
  const worst = calls * perCall
  assert.equal(worst, 17_000)
  assert.ok(
    worst + MARGIN_MS <= CHECKOUT_TIMEOUT_MS,
    `worst case ${worst} ms + ${MARGIN_MS} ms margin exceeds CHECKOUT_TIMEOUT_MS ${CHECKOUT_TIMEOUT_MS} ms`,
  )
})
