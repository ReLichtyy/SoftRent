import { test } from 'node:test'
import assert from 'node:assert/strict'
import type Stripe from 'stripe'
import { allPlanPrices, describePriceTerms, lookupKey, parseLookupKey, planPriceFor, priceMatchesPlan } from '../src/server/billing.ts'
import { CICLOS, PAID_PLAN_IDS } from '../src/lib/paid-plans.ts'

test('lookup keys: parseLookupKey is the inverse of lookupKey for every paid plan and cycle', () => {
  for (const plan of PAID_PLAN_IDS) {
    for (const ciclo of CICLOS) assert.deepEqual(parseLookupKey(lookupKey(plan, ciclo)), { plan, ciclo })
  }
})

test('lookup keys: anything else is not a /precios price', () => {
  for (const key of [null, undefined, '', 'softrent_medida_mensual', 'softrent_pro', 'softrent_pro_semanal', 'otro_pro_mensual', 'softrent_pro_mensual_v2', 'SOFTRENT_PRO_MENSUAL']) {
    assert.equal(parseLookupKey(key), null, String(key))
  }
})

test('priceMatchesPlan: same cents, USD, 1 month or 1 year; product is not compared', () => {
  const p = planPriceFor('crecimiento', 'mensual')
  const price = (over: Partial<Pick<Stripe.Price, 'unit_amount' | 'currency' | 'recurring'>> = {}) => ({
    unit_amount: p.unitAmountCents,
    currency: 'usd',
    recurring: { interval: 'month', interval_count: 1 } as Stripe.Price.Recurring,
    ...over,
  })
  assert.equal(priceMatchesPlan(price(), p), true)
  assert.equal(priceMatchesPlan(price({ unit_amount: p.unitAmountCents + 1 }), p), false)
  assert.equal(priceMatchesPlan(price({ unit_amount: null }), p), false)
  assert.equal(priceMatchesPlan(price({ currency: 'eur' }), p), false)
  assert.equal(priceMatchesPlan(price({ recurring: null }), p), false)
  assert.equal(priceMatchesPlan(price({ recurring: { interval: 'year', interval_count: 1 } as Stripe.Price.Recurring }), p), false)
  assert.equal(priceMatchesPlan(price({ recurring: { interval: 'month', interval_count: 3 } as Stripe.Price.Recurring }), p), false)
  assert.equal(allPlanPrices().every((x) => priceMatchesPlan({ unit_amount: x.unitAmountCents, currency: 'usd', recurring: { interval: x.interval, interval_count: 1 } as Stripe.Price.Recurring }, x)), true)
})

test('priceMatchesPlan: a price that also charges in another currency does not match; absent or USD-only options do', () => {
  const p = planPriceFor('pro', 'anual')
  const option = (unit_amount: number) => ({ unit_amount, tax_behavior: 'unspecified' }) as Stripe.Price.CurrencyOptions
  const price = (currency_options?: Stripe.Price['currency_options']) => ({
    unit_amount: p.unitAmountCents,
    currency: 'usd',
    recurring: { interval: 'year', interval_count: 1 } as Stripe.Price.Recurring,
    currency_options,
  })
  // Without expand Stripe leaves currency_options out (scripts/stripe-setup.ts): read as USD only.
  assert.equal(priceMatchesPlan(price(), p), true)
  // Expanded, Stripe lists the default currency too.
  assert.equal(priceMatchesPlan(price({ usd: option(p.unitAmountCents) }), p), true)
  // Checkout would charge a customer in their local currency, not the USD that /precios shows.
  assert.equal(priceMatchesPlan(price({ usd: option(p.unitAmountCents), eur: option(240000) }), p), false)
  assert.equal(priceMatchesPlan(price({ crc: option(130000000) }), p), false)
  assert.equal(
    describePriceTerms(price({ usd: option(p.unitAmountCents), mxn: option(1), eur: option(1) })),
    '259000 usd / 1 year, also in eur, mxn (currency_options)',
  )
  assert.equal(describePriceTerms(price({ usd: option(p.unitAmountCents) })), '259000 usd / 1 year')
})
