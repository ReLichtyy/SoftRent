import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import type Stripe from 'stripe'
import { planPorId } from '../src/content/planes.ts'
import {
  CHECKOUT_CANCELLED_PARAM,
  CHECKOUT_CANCELLED_VALUE,
  PAYMENT_RECEIVED_PATH,
  PRICING_PATH,
} from '../src/lib/checkout-routes.ts'
import { allPlanPrices, planPriceFor } from '../src/server/billing.ts'
import {
  BUSINESS_NAME_FIELD,
  BUSINESS_NAME_MAX_LENGTH,
  CHECKOUT_MESSAGES,
  buildCheckoutSessionParams,
  handleCheckout,
  parseCheckoutInput,
  type CheckoutStripe,
} from '../src/server/checkout.ts'
import type { PaidPlanId, ServiceId } from '../src/lib/paid-plans.ts'

/** Servicios válidos para cada plan (tantos como `servicios` en planes.ts). */
const PICK: Record<PaidPlanId, ServiceId[]> = {
  arranque: ['web'],
  crecimiento: ['web', 'booking'],
  pro: ['web', 'booking', 'payments'],
}

const post = (body: unknown, url = 'https://softrent.test/api/checkout') =>
  new Request(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  })

type ListedPrice = Awaited<ReturnType<CheckoutStripe['prices']['list']>>['data'][number]

/** The Stripe price that `npm run stripe:setup` creates for a lookup key (amounts from planes.ts). */
function stripePriceFor(key: string): ListedPrice {
  const p = allPlanPrices().find((x) => x.lookupKey === key)
  assert.ok(p, `unknown lookup key ${key}`)
  return {
    id: 'price_123',
    unit_amount: p.unitAmountCents,
    currency: 'usd',
    recurring: { interval: p.interval, interval_count: 1 } as Stripe.Price.Recurring,
  }
}

/** Fake Stripe. By default prices.list answers the matching price of the requested lookup key. */
function fakeStripe(prices?: ListedPrice[]) {
  const calls: { list: Stripe.PriceListParams[]; create: Stripe.Checkout.SessionCreateParams[] } = { list: [], create: [] }
  const stripe: CheckoutStripe = {
    prices: {
      list: async (params) => (
        calls.list.push(params), { data: prices ?? (params.lookup_keys ?? []).map(stripePriceFor) }
      ),
    },
    checkout: {
      sessions: {
        create: async (params) => (calls.create.push(params), { url: 'https://checkout.stripe.test/c/pay/cs_1' }),
      },
    },
  }
  return { stripe, calls }
}

test('catalog: six USD prices from planes.ts, annual charges ten months', () => {
  assert.deepEqual(
    allPlanPrices().map((p) => [p.lookupKey, p.unitAmountCents, p.interval]),
    [
      ['softrent_arranque_mensual', 7800, 'month'],
      ['softrent_arranque_anual', 78000, 'year'],
      ['softrent_crecimiento_mensual', 12900, 'month'],
      ['softrent_crecimiento_anual', 129000, 'year'],
      ['softrent_pro_mensual', 25900, 'month'],
      ['softrent_pro_anual', 259000, 'year'],
    ],
  )
  assert.equal(planPriceFor('pro', 'anual').productKey, 'softrent_pro')
})

test('input: accepts only paid plans and known cycles', () => {
  assert.deepEqual(parseCheckoutInput({ plan: 'crecimiento', ciclo: 'anual', servicios: PICK.crecimiento }), {
    ok: true,
    value: { plan: 'crecimiento', ciclo: 'anual', servicios: PICK.crecimiento, locale: 'es' },
  })
  const cases: Array<[unknown, string]> = [
    [null, CHECKOUT_MESSAGES.es.invalidBody],
    [[], CHECKOUT_MESSAGES.es.invalidBody],
    ['pro', CHECKOUT_MESSAGES.es.invalidBody],
    [{ plan: 'medida', ciclo: 'mensual' }, CHECKOUT_MESSAGES.es.customPlan],
    [{ plan: 'gratis', ciclo: 'mensual' }, CHECKOUT_MESSAGES.es.invalidPlan],
    [{ plan: 'toString', ciclo: 'mensual' }, CHECKOUT_MESSAGES.es.invalidPlan],
    [{ ciclo: 'mensual' }, CHECKOUT_MESSAGES.es.invalidPlan],
    [{ plan: 'pro', ciclo: 'semanal', servicios: PICK.pro }, CHECKOUT_MESSAGES.es.invalidCiclo],
    [{ plan: 'pro' }, CHECKOUT_MESSAGES.es.invalidCiclo],
  ]
  for (const [body, error] of cases) assert.deepEqual(parseCheckoutInput(body), { ok: false, error })
})

test('input: services must be known, distinct and exactly as many as the plan includes', () => {
  const ok = parseCheckoutInput({ plan: 'crecimiento', ciclo: 'mensual', servicios: ['invoicing', 'web'] })
  assert.ok(ok.ok)
  assert.deepEqual(ok.value.servicios, ['invoicing', 'web'])
  for (const servicios of [
    undefined,
    'web,booking',
    [],
    ['web'],
    ['web', 'booking', 'payments'],
    ['web', 'web'],
    ['web', 'chatbot'],
    ['web', 1],
  ]) {
    assert.deepEqual(parseCheckoutInput({ plan: 'crecimiento', ciclo: 'mensual', servicios }), {
      ok: false,
      error: CHECKOUT_MESSAGES.es.invalidServices,
    })
  }
  assert.deepEqual(parseCheckoutInput({ plan: 'arranque', ciclo: 'anual', servicios: ['web'], locale: 'en' }).ok, true)
  assert.deepEqual(parseCheckoutInput({ plan: 'pro', ciclo: 'anual', servicios: ['web'], locale: 'en' }), {
    ok: false,
    error: CHECKOUT_MESSAGES.en.invalidServices,
  })
})

test('input: locale is en only when the browser says en; anything else is es', () => {
  const localeOf = (locale: unknown) => {
    const input = parseCheckoutInput({ plan: 'pro', ciclo: 'mensual', servicios: PICK.pro, locale })
    assert.ok(input.ok)
    return input.value.locale
  }
  assert.equal(localeOf('en'), 'en')
  assert.equal(localeOf('es'), 'es')
  assert.equal(localeOf(undefined), 'es')
  assert.equal(localeOf('fr'), 'es')
  assert.deepEqual(parseCheckoutInput({ plan: 'medida', ciclo: 'mensual', locale: 'en' }), {
    ok: false,
    error: CHECKOUT_MESSAGES.en.customPlan,
  })
})

test('session params: subscription with phone, business name, Spanish, return URLs and metadata', () => {
  const params = buildCheckoutSessionParams({
    plan: 'pro',
    ciclo: 'mensual',
    servicios: PICK.pro,
    priceId: 'price_abc',
    origin: 'https://softrent.test',
    locale: 'es',
  })
  assert.equal(params.mode, 'subscription')
  assert.deepEqual(params.line_items, [{ price: 'price_abc', quantity: 1 }])
  assert.equal(params.success_url, 'https://softrent.test/payment-received?session_id={CHECKOUT_SESSION_ID}')
  assert.equal(params.cancel_url, 'https://softrent.test/pricing?checkout=cancelled#planes')
  assert.equal(params.locale, 'es')
  assert.deepEqual(params.phone_number_collection, { enabled: true })
  assert.deepEqual(params.custom_fields, [
    {
      key: BUSINESS_NAME_FIELD,
      label: { type: 'custom', custom: 'Nombre del negocio' },
      type: 'text',
      text: { maximum_length: BUSINESS_NAME_MAX_LENGTH },
    },
  ])
  // Stripe accepts 1-255; it is stored in the subscription metadata (max 500) and shown in Discord.
  assert.equal(BUSINESS_NAME_MAX_LENGTH, 100)
  assert.match(BUSINESS_NAME_FIELD, /^[a-zA-Z0-9]+$/)
  assert.deepEqual(params.subscription_data?.metadata, { plan: 'pro', ciclo: 'mensual', servicios: 'web,booking,payments' })
  assert.deepEqual(params.metadata, { plan: 'pro', ciclo: 'mensual', servicios: 'web,booking,payments' })
})

test('session params: English opens Checkout in English and returns under /en', () => {
  const params = buildCheckoutSessionParams({
    plan: 'crecimiento',
    ciclo: 'anual',
    servicios: PICK.crecimiento,
    priceId: 'price_abc',
    origin: 'https://softrent.test',
    locale: 'en',
  })
  assert.equal(params.locale, 'en')
  assert.equal(params.success_url, 'https://softrent.test/en/payment-received?session_id={CHECKOUT_SESSION_ID}')
  assert.equal(params.cancel_url, 'https://softrent.test/en/pricing?checkout=cancelled#planes')
  assert.equal(params.custom_fields?.[0].label.custom, 'Business name')
  const submit = params.custom_text?.submit
  assert.ok(submit && typeof submit === 'object')
  assert.match(submit.message, /We’ll message you on WhatsApp/)
  // The webhook reads plan, cycle and services; the language does not change them.
  assert.deepEqual(params.metadata, { plan: 'crecimiento', ciclo: 'anual', servicios: 'web,booking' })
})

test('session params: Adaptive Pricing is off, so Checkout charges in USD as /pricing says', () => {
  const params = buildCheckoutSessionParams({
    plan: 'pro',
    ciclo: 'anual',
    servicios: PICK.pro,
    priceId: 'price_abc',
    origin: 'https://softrent.test',
    locale: 'es',
  })
  // Without it, Checkout follows the Dashboard setting and may offer the customer's local currency.
  assert.deepEqual(params.adaptive_pricing, { enabled: false })
})

test('session params: return URLs use the routes of src/lib/checkout-routes.ts that the site reads', () => {
  const params = buildCheckoutSessionParams({
    plan: 'pro',
    ciclo: 'mensual',
    servicios: PICK.pro,
    priceId: 'price_abc',
    origin: 'https://softrent.test',
    locale: 'es',
  })
  const success = new URL(params.success_url!)
  assert.equal(success.pathname, PAYMENT_RECEIVED_PATH)
  const cancel = new URL(params.cancel_url!)
  assert.equal(cancel.pathname, PRICING_PATH)
  assert.equal(cancel.searchParams.get(CHECKOUT_CANCELLED_PARAM), CHECKOUT_CANCELLED_VALUE)
  assert.equal(cancel.hash, '#planes')
})

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const ROUTES_OWNER = join(repoRoot, 'src', 'lib', 'checkout-routes.ts')

/** Code without comments (block, JSX and line comments), so prose that names a route does not count. */
function withoutComments(code: string): string {
  return code.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:\\])\/\/[^\n]*/g, '$1')
}

/** String literals in `code` that spell a Checkout return route instead of importing it. */
function checkoutRouteLiterals(code: string): string[] {
  const literal = /(['"`])[^'"`\n]*?(?:payment-received|checkout=cancelled)[^'"`\n]*?\1/g
  return [...withoutComments(code).matchAll(literal)].map((m) => m[0])
}

test('checkout return routes are written only in src/lib/checkout-routes.ts', () => {
  const files = ['src', 'api', 'scripts'].flatMap((dir) =>
    readdirSync(join(repoRoot, dir), { withFileTypes: true, recursive: true })
      .filter((entry) => entry.isFile() && /\.(ts|tsx|mts|mjs|js|jsx)$/.test(entry.name))
      .map((entry) => join(entry.parentPath, entry.name)),
  )
  const offenders = files
    .filter((file) => file !== ROUTES_OWNER)
    .flatMap((file) => checkoutRouteLiterals(readFileSync(file, 'utf8')).map((lit) => `${relative(repoRoot, file)}: ${lit}`))
  assert.deepEqual(offenders, [])
})

test('the route checker flags literals in code and ignores comments', () => {
  assert.deepEqual(checkoutRouteLiterals("{ path: 'payment-received', lazy }"), ["'payment-received'"])
  assert.deepEqual(checkoutRouteLiterals('cancel_url: `${o}/pricing?checkout=cancelled#planes`,'), ['`${o}/pricing?checkout=cancelled#planes`'])
  // A bare 'cancelled' is an ordinary word (a subscription status, a label), not a route.
  assert.deepEqual(checkoutRouteLiterals("const status = 'cancelled'"), [])
  assert.deepEqual(checkoutRouteLiterals("// /payment-received da el pago por hecho\n/* `?checkout=cancelled#planes` */\nconst x = 'https://a.b'"), [])
})

test('session params: card only, no delayed payment methods', () => {
  const params = buildCheckoutSessionParams({
    plan: 'arranque',
    ciclo: 'anual',
    servicios: PICK.arranque,
    priceId: 'price_abc',
    origin: 'https://softrent.test',
    locale: 'es',
  })
  assert.deepEqual(params.allowed_payment_method_types, ['card'])
})

test('handler: valid request looks up the price by lookup key and returns the Checkout url', async () => {
  const { stripe, calls } = fakeStripe()
  const keys: string[] = []
  const res = await handleCheckout(post({ plan: 'arranque', ciclo: 'anual', servicios: PICK.arranque }), {
    env: { STRIPE_SECRET_KEY: 'sk_test_x' },
    stripe: (key) => (keys.push(key), stripe),
  })
  assert.equal(res.status, 200)
  assert.deepEqual(await res.json(), { url: 'https://checkout.stripe.test/c/pay/cs_1' })
  assert.deepEqual(keys, ['sk_test_x'])
  // currency_options only comes with expand; without it a multi-currency price would look USD-only.
  assert.deepEqual(calls.list, [
    { lookup_keys: ['softrent_arranque_anual'], active: true, limit: 1, expand: ['data.currency_options'] },
  ])
  assert.equal(calls.create[0].line_items?.[0].price, 'price_123')
  assert.ok(calls.create[0].success_url?.startsWith('https://softrent.test/payment-received'))
})

test('handler: SITE_URL overrides the request origin', async () => {
  const { stripe, calls } = fakeStripe()
  await handleCheckout(post({ plan: 'pro', ciclo: 'mensual', servicios: PICK.pro }, 'http://localhost:5174/api/checkout'), {
    env: { STRIPE_SECRET_KEY: 'sk_test_x', SITE_URL: 'https://softrent.example/' },
    stripe: () => stripe,
  })
  assert.equal(calls.create[0].cancel_url, 'https://softrent.example/pricing?checkout=cancelled#planes')
})

test('handler: errors come back in the customer language', async () => {
  const res = await handleCheckout(post({ plan: 'pro', ciclo: 'anual', servicios: PICK.pro, locale: 'en' }), { env: {}, stripe: () => fakeStripe().stripe })
  assert.equal(res.status, 503)
  assert.deepEqual(await res.json(), { error: CHECKOUT_MESSAGES.en.unavailable })
})

test('handler: bad input is a 400 before touching Stripe', async () => {
  for (const body of ['{not json', { plan: 'medida', ciclo: 'mensual' }, { plan: 'pro', ciclo: 'x', servicios: PICK.pro }]) {
    const res = await handleCheckout(post(body), {
      env: {},
      stripe: () => assert.fail('Stripe must not be created for invalid input'),
    })
    assert.equal(res.status, 400)
    assert.equal(typeof (await res.json()).error, 'string')
  }
})

test('handler: missing key, missing price or invalid SITE_URL is 503; Stripe failure is 502', async (t) => {
  t.mock.method(console, 'error', () => {})
  const run = (env: Record<string, string>, stripe: CheckoutStripe) =>
    handleCheckout(post({ plan: 'pro', ciclo: 'anual', servicios: PICK.pro }), { env, stripe: () => stripe })

  const noKey = await run({}, fakeStripe().stripe)
  assert.equal(noKey.status, 503)
  assert.deepEqual(await noKey.json(), { error: CHECKOUT_MESSAGES.es.unavailable })

  assert.equal((await run({ STRIPE_SECRET_KEY: 'sk_test_x' }, fakeStripe([]).stripe)).status, 503)
  assert.equal((await run({ STRIPE_SECRET_KEY: 'sk_test_x', SITE_URL: 'nope' }, fakeStripe().stripe)).status, 503)

  const failing: CheckoutStripe = {
    prices: { list: async () => { throw new Error('network down') } },
    checkout: { sessions: { create: async () => ({ url: null }) } },
  }
  const res = await run({ STRIPE_SECRET_KEY: 'sk_test_x' }, failing)
  assert.equal(res.status, 502)
  assert.deepEqual(await res.json(), { error: CHECKOUT_MESSAGES.es.stripeFailed })
})

test('session params: the submit text says we will write by WhatsApp to the phone number', () => {
  const params = buildCheckoutSessionParams({
    plan: 'crecimiento',
    ciclo: 'mensual',
    servicios: PICK.crecimiento,
    priceId: 'price_abc',
    origin: 'https://softrent.test',
    locale: 'es',
  })
  assert.deepEqual(params.custom_text, {
    submit: { message: 'Le escribiremos por WhatsApp a este número para coordinar sus servicios.' },
  })
})

test('handler: Stripe returning a Checkout Session without url is 502', async (t) => {
  const errors = t.mock.method(console, 'error', () => {})
  const noUrl: CheckoutStripe = {
    prices: { list: async () => ({ data: [stripePriceFor('softrent_pro_anual')] }) },
    checkout: { sessions: { create: async () => ({ url: null }) } },
  }
  const res = await handleCheckout(post({ plan: 'pro', ciclo: 'anual', servicios: PICK.pro }), {
    env: { STRIPE_SECRET_KEY: 'sk_test_x' },
    stripe: () => noUrl,
  })
  assert.equal(res.status, 502)
  assert.deepEqual(await res.json(), { error: CHECKOUT_MESSAGES.es.stripeFailed })
  assert.equal(errors.mock.callCount(), 1)
  assert.match(String(errors.mock.calls[0].arguments[1]), /without url/)
})

test('catalog: a non-whole USD price throws instead of being rounded to whole dollars', () => {
  const arranque = planPorId('arranque')!
  const withPrice = (precioUsd: number | undefined) => (id: string) => (id === 'arranque' ? { ...arranque, precioUsd } : undefined)

  assert.equal(planPriceFor('arranque', 'mensual', withPrice(80)).unitAmountCents, 8000)
  assert.equal(planPriceFor('arranque', 'anual', withPrice(80)).unitAmountCents, 80000)
  for (const ciclo of ['mensual', 'anual'] as const) {
    assert.throws(() => planPriceFor('arranque', ciclo, withPrice(78.5)), /arranque.*78\.5.*whole/)
    assert.throws(() => planPriceFor('arranque', ciclo, withPrice(Number.NaN)), /whole/)
  }
  assert.throws(() => planPriceFor('arranque', 'mensual', withPrice(undefined)), /no USD price/)
})

test('handler: a Stripe price that does not charge what planes.ts says is 503 and Checkout is not opened', async (t) => {
  const errors = t.mock.method(console, 'error', () => {})
  const right = stripePriceFor('softrent_pro_anual')
  const wrong: Array<[string, ListedPrice]> = [
    ['amount', { ...right, unit_amount: 25900 }],
    ['currency', { ...right, currency: 'crc' }],
    ['interval', { ...right, recurring: { ...right.recurring!, interval: 'month' } }],
    ['interval_count', { ...right, recurring: { ...right.recurring!, interval_count: 12 } }],
    ['one-time price', { ...right, recurring: null }],
    ['tiered price (no unit_amount)', { ...right, unit_amount: null }],
  ]
  for (const [what, price] of wrong) {
    const { stripe, calls } = fakeStripe([price])
    const res = await handleCheckout(post({ plan: 'pro', ciclo: 'anual', servicios: PICK.pro }), { env: { STRIPE_SECRET_KEY: 'sk_test_x' }, stripe: () => stripe })
    assert.equal(res.status, 503, what)
    assert.deepEqual(await res.json(), { error: CHECKOUT_MESSAGES.es.unavailable }, what)
    assert.deepEqual(calls.create, [], `${what}: no Checkout Session`)
  }
  // The log names the price, the lookup key and both terms; no customer data is involved.
  assert.equal(errors.mock.callCount(), wrong.length)
  const firstLog = String(errors.mock.calls[0].arguments[1])
  assert.match(firstLog, /price_123.*softrent_pro_anual.*25900 usd \/ 1 year.*259000 usd \/ 1 year/)

  // The matching price still opens Checkout.
  const ok = await handleCheckout(post({ plan: 'pro', ciclo: 'anual', servicios: PICK.pro }), {
    env: { STRIPE_SECRET_KEY: 'sk_test_x' },
    stripe: () => fakeStripe([right]).stripe,
  })
  assert.equal(ok.status, 200)
})

test('handler: a price that also has another currency option is 503, logged with the currencies, and Checkout is not opened', async (t) => {
  const errors = t.mock.method(console, 'error', () => {})
  const right = stripePriceFor('softrent_pro_anual')
  const option = (unit_amount: number) => ({ unit_amount, tax_behavior: 'unspecified' }) as Stripe.Price.CurrencyOptions
  const multiCurrency = { ...right, currency_options: { usd: option(259000), eur: option(240000) } }
  const { stripe, calls } = fakeStripe([multiCurrency])
  const res = await handleCheckout(post({ plan: 'pro', ciclo: 'anual', servicios: PICK.pro }), { env: { STRIPE_SECRET_KEY: 'sk_test_x' }, stripe: () => stripe })
  assert.equal(res.status, 503)
  assert.deepEqual(await res.json(), { error: CHECKOUT_MESSAGES.es.unavailable })
  assert.deepEqual(calls.create, [])
  assert.equal(errors.mock.callCount(), 1)
  assert.match(String(errors.mock.calls[0].arguments[1]), /price_123.*softrent_pro_anual.*also in eur \(currency_options\)/)

  // Expanded with USD only (Stripe lists the default currency too): Checkout opens.
  const usdOnly = fakeStripe([{ ...right, currency_options: { usd: option(259000) } }])
  const ok = await handleCheckout(post({ plan: 'pro', ciclo: 'anual', servicios: PICK.pro }), { env: { STRIPE_SECRET_KEY: 'sk_test_x' }, stripe: () => usdOnly.stripe })
  assert.equal(ok.status, 200)
})
