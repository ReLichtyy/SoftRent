import { test } from 'node:test'
import assert from 'node:assert/strict'
import Stripe from 'stripe'
import {
  BUSINESS_NAME_METADATA,
  DISCORD_TIMEOUT_MS,
  discordContent,
  discordPayload,
  escapeDiscordMarkdown,
  handleStripeWebhook,
  notificationForEvent,
  sendDiscord,
  type Notification,
  type WebhookStripe,
} from '../src/server/webhook.ts'

const SECRET = 'whsec_test_secret'
const DISCORD = 'https://discord.test/api/webhooks/1/abc'
const ENV = { STRIPE_SECRET_KEY: 'sk_test_x', STRIPE_WEBHOOK_SECRET: SECRET, DISCORD_WEBHOOK_URL: DISCORD }
// Real SDK for signature verification only; no request is made with this key.
const sdk = new Stripe('sk_test_x')

const sessionCompleted = {
  id: 'evt_1',
  object: 'event',
  type: 'checkout.session.completed',
  data: {
    object: {
      id: 'cs_1',
      object: 'checkout.session',
      payment_status: 'paid',
      metadata: { plan: 'crecimiento', ciclo: 'mensual', servicios: 'web,booking' },
      amount_total: 12900,
      currency: 'usd',
      subscription: 'sub_1',
      customer_details: { email: 'ana@example.com', phone: '+50688887777' },
      custom_fields: [{ key: 'nombrenegocio', type: 'text', text: { value: '  Café @everyone ' } }],
    },
  },
}

// The invoice as the SDK returns it (API version pinned by the SDK, no expand): it has `parent`,
// with the subscription id and the snapshot of its metadata.
const invoiceFromSdk = {
  id: 'in_1',
  object: 'invoice',
  amount_due: 259000,
  attempt_count: 2,
  currency: 'usd',
  customer_email: 'luis@example.com',
  customer_phone: null,
  parent: {
    type: 'subscription_details',
    subscription_details: {
      subscription: 'sub_2',
      metadata: { plan: 'pro', ciclo: 'anual', servicios: 'web,booking,payments', [BUSINESS_NAME_METADATA]: 'Taller Luis' },
    },
  },
}

// The event as a webhook endpoint on an API version before 2025-03-31 sends it:
// no `parent`, the subscription sits at the top level of the invoice.
const invoiceFailed = {
  id: 'evt_2',
  object: 'event',
  type: 'invoice.payment_failed',
  data: {
    object: {
      id: 'in_1',
      object: 'invoice',
      amount_due: 259000,
      attempt_count: 1,
      currency: 'usd',
      customer_email: 'luis@example.com',
      customer_phone: null,
      subscription: 'sub_2',
      subscription_details: { metadata: {} },
    },
  },
}

const subscriptionDeleted = {
  id: 'evt_3',
  object: 'event',
  type: 'customer.subscription.deleted',
  data: {
    object: {
      id: 'sub_3',
      object: 'subscription',
      customer: 'cus_3',
      currency: 'usd',
      metadata: { plan: 'arranque', ciclo: 'anual', servicios: 'invoicing', [BUSINESS_NAME_METADATA]: 'Panadería Sol' },
      items: { data: [{ price: { unit_amount: 78000 } }] },
    },
  },
}

/** Metadata of subscription sub_2: Checkout's plan and cycle plus the business name saved on payment. */
const SUB_2_METADATA = { plan: 'pro', ciclo: 'anual', servicios: 'web,booking,payments', [BUSINESS_NAME_METADATA]: 'Taller Luis' }

/** The subscription as `subscriptions.retrieve` returns it, with one item on the given price. */
const subscriptionWithPrice = (lookupKey: string | null, id = 'sub_2', metadata: Record<string, string> = SUB_2_METADATA) =>
  ({
    id,
    object: 'subscription',
    metadata,
    items: { object: 'list', data: [{ price: { id: 'price_x', object: 'price', lookup_key: lookupKey, unit_amount: 25900 } }] },
  }) as unknown as Stripe.Subscription

/** An invoice metadata snapshot that is out of date: the subscription changed after the invoice was finalized. */
const STALE_INVOICE_METADATA = { plan: 'arranque', ciclo: 'mensual', [BUSINESS_NAME_METADATA]: 'Nombre viejo en la factura' }

/** The re-fetched invoice of subscription `subscription` (an id or an object), with its metadata snapshot. */
const invoiceOf = (
  subscription: string | object = 'sub_2',
  metadata: Record<string, string> = invoiceFromSdk.parent.subscription_details.metadata,
) =>
  ({
    ...invoiceFromSdk,
    parent: { type: 'subscription_details', subscription_details: { subscription, metadata } },
  }) as unknown as Stripe.Invoice

type FakeStripeOptions = {
  retrieveInvoice?: (id: string) => Promise<Stripe.Invoice>
  retrieveSubscription?: (id: string) => Promise<Stripe.Subscription>
  retrieveCustomer?: (id: string) => Promise<Stripe.Customer | Stripe.DeletedCustomer>
  updateSubscription?: (id: string, params: Stripe.SubscriptionUpdateParams) => Promise<unknown>
}

/**
 * Stripe double. Every retrieve records all its arguments, so a test can check that no
 * call sends params (an `expand` too deep for Stripe fails the real request with 400).
 */
function fakeStripe({
  retrieveInvoice = async () => invoiceFromSdk as unknown as Stripe.Invoice,
  // No lookup key on the price by default: plan and cycle fall back to the metadata.
  retrieveSubscription = async (id) => subscriptionWithPrice(null, id),
  retrieveCustomer = async (id) =>
    ({ id, object: 'customer', deleted: undefined, email: 'sol@example.com', phone: '+50611112222' }) as unknown as Stripe.Customer,
  updateSubscription = async () => undefined,
}: FakeStripeOptions = {}) {
  const updates: Array<[string, Stripe.SubscriptionUpdateParams]> = []
  const invoiceCalls: unknown[][] = []
  const subscriptionCalls: unknown[][] = []
  const customerCalls: unknown[][] = []
  const stripe: WebhookStripe = {
    webhooks: sdk.webhooks,
    subscriptions: {
      update: async (id, params) => {
        updates.push([id, params])
        return updateSubscription(id, params)
      },
      retrieve: async (id: string, ...rest: unknown[]) => {
        subscriptionCalls.push([id, ...rest])
        return retrieveSubscription(id)
      },
    },
    customers: {
      retrieve: async (id: string, ...rest: unknown[]) => {
        customerCalls.push([id, ...rest])
        return retrieveCustomer(id)
      },
    },
    invoices: {
      retrieve: async (id: string, ...rest: unknown[]) => {
        invoiceCalls.push([id, ...rest])
        return retrieveInvoice(id)
      },
    },
  }
  return { stripe, updates, invoiceCalls, subscriptionCalls, customerCalls }
}

/** First argument (the id) of each recorded call. */
const ids = (calls: unknown[][]) => calls.map(([id]) => id)

const asEvent = (e: object) => e as unknown as Stripe.Event

function signedRequest(event: object, secret = SECRET) {
  const payload = JSON.stringify(event)
  const signature = sdk.webhooks.generateTestHeaderString({ payload, secret })
  return new Request('https://softrent.test/api/stripe-webhook', {
    method: 'POST',
    headers: { 'stripe-signature': signature, 'content-type': 'application/json' },
    body: payload,
  })
}

function fakeFetch(status = 204) {
  const sent: Array<{ url: string; body: unknown }> = []
  const fetchImpl = (async (url: string | URL | Request, init?: RequestInit) => {
    sent.push({ url: String(url), body: JSON.parse(String(init?.body)) })
    return new Response(status === 204 ? null : 'boom', { status })
  }) as typeof fetch
  return { fetchImpl, sent }
}

test('checkout.session.completed -> new payment, saves business name on the subscription', async () => {
  const { stripe, updates } = fakeStripe()
  const n = await notificationForEvent(asEvent(sessionCompleted), stripe)
  assert.deepEqual(n, {
    kind: 'pago_nuevo',
    eventId: 'evt_1',
    plan: 'crecimiento',
    ciclo: 'mensual',
    amountCents: 12900,
    currency: 'usd',
    businessName: 'Café @everyone',
    services: 'web,booking',
    phone: '+50688887777',
    email: 'ana@example.com',
    invoice: null,
  })
  assert.deepEqual(updates, [['sub_1', { metadata: { [BUSINESS_NAME_METADATA]: 'Café @everyone' } }]])
  assert.equal(
    discordContent(n!),
    [
      '**Pago nuevo** · SoftRent',
      'Plan: crecimiento (mensual)',
      'Servicios: web, booking',
      'Monto: 129.00 USD',
      'Negocio: Café @everyone',
      'WhatsApp: +50688887777',
      'Correo: ana@example.com',
      '-# Evento `evt_1`',
    ].join('\n'),
  )
  assert.deepEqual(discordPayload(n!).allowed_mentions, { parse: [] })
})

test('invoice.payment_failed -> re-fetches the invoice and its subscription with no params; message has invoice id and attempt', async () => {
  const { stripe, invoiceCalls, subscriptionCalls } = fakeStripe()
  const n = await notificationForEvent(asEvent(invoiceFailed), stripe)
  // Only the id: no expand (Stripe rejects an expand deeper than 4 levels with a 400).
  assert.deepEqual(invoiceCalls, [['in_1']])
  assert.deepEqual(subscriptionCalls, [['sub_2']], 'the subscription id comes from invoice.parent')
  // attempt_count is the one of this event (1): the re-fetched invoice (2) may already be on a later attempt.
  assert.equal(
    discordContent(n!),
    [
      '**Cobro fallido** · SoftRent',
      'Plan: pro (anual)',
      'Servicios: web, booking, payments',
      'Monto: 2590.00 USD',
      'Factura: `in_1` · Intento 1',
      'Negocio: Taller Luis',
      'WhatsApp: (sin dato)',
      'Correo: luis@example.com',
      '-# Evento `evt_2`',
    ].join('\n'),
  )
})

test('invoice.payment_failed -> every Stripe retry is announced with its own attempt number', async () => {
  const { fetchImpl, sent } = fakeFetch()
  for (const attempt of [1, 2, 3]) {
    // Stripe can deliver an event late: by then the invoice is on attempt 4.
    const { stripe } = fakeStripe({
      retrieveInvoice: async () => ({ ...invoiceFromSdk, attempt_count: 4, amount_due: 1 }) as unknown as Stripe.Invoice,
    })
    const event = {
      ...invoiceFailed,
      id: `evt_retry${attempt}`,
      data: { object: { ...invoiceFailed.data.object, attempt_count: attempt } },
    }
    const res = await handleStripeWebhook(signedRequest(event), { env: ENV, stripe: () => stripe, fetch: fetchImpl })
    assert.equal(res.status, 200)
  }
  const amountLines = sent.map((s) => (s.body as { content: string }).content.split('\n')[3])
  assert.deepEqual(amountLines, Array(3).fill('Monto: 2590.00 USD'), 'amount_due of the event, not of the re-fetched invoice')
  const invoiceLines = sent.map((s) => (s.body as { content: string }).content.split('\n')[4])
  assert.deepEqual(invoiceLines, [
    'Factura: `in_1` · Intento 1',
    'Factura: `in_1` · Intento 2',
    'Factura: `in_1` · Intento 3',
  ])
})

test('customer.subscription.deleted -> cancellation with contact from the customer', async () => {
  const n = await notificationForEvent(asEvent(subscriptionDeleted), fakeStripe().stripe)
  assert.equal(
    discordContent(n!),
    [
      '**Suscripción cancelada** · SoftRent',
      'Plan: arranque (anual)',
      'Servicios: invoicing',
      'Monto: 780.00 USD',
      'Negocio: Panadería Sol',
      'WhatsApp: +50611112222',
      'Correo: sol@example.com',
      '-# Evento `evt_3`',
    ].join('\n'),
  )
})

test('unhandled event types produce no notification', async () => {
  assert.equal(await notificationForEvent(asEvent({ id: 'evt_x', type: 'customer.created', data: { object: {} } }), fakeStripe().stripe), null)
})

test('handler: valid signature posts to Discord and answers 200', async () => {
  const { stripe } = fakeStripe()
  const { fetchImpl, sent } = fakeFetch()
  const res = await handleStripeWebhook(signedRequest(sessionCompleted), { env: ENV, stripe: () => stripe, fetch: fetchImpl })
  assert.equal(res.status, 200)
  assert.deepEqual(await res.json(), { received: true, handled: true })
  assert.equal(sent.length, 1)
  assert.equal(sent[0].url, DISCORD)
  assert.deepEqual((sent[0].body as { allowed_mentions: unknown }).allowed_mentions, { parse: [] })
})

test('handler: invalid or missing signature is 400 and nothing is sent', async (t) => {
  t.mock.method(console, 'warn', () => {})
  const { stripe } = fakeStripe()
  const { fetchImpl, sent } = fakeFetch()
  const deps = { env: ENV, stripe: () => stripe, fetch: fetchImpl }

  assert.equal((await handleStripeWebhook(signedRequest(sessionCompleted, 'whsec_other'), deps)).status, 400)

  const tampered = signedRequest(sessionCompleted)
  const forged = new Request(tampered.url, {
    method: 'POST',
    headers: tampered.headers,
    body: JSON.stringify({ ...sessionCompleted, id: 'evt_forged' }),
  })
  assert.equal((await handleStripeWebhook(forged, deps)).status, 400)

  const unsigned = new Request(tampered.url, { method: 'POST', body: JSON.stringify(sessionCompleted) })
  assert.equal((await handleStripeWebhook(unsigned, deps)).status, 400)
  assert.equal(sent.length, 0)
})

test('handler: unhandled event is 200 without Discord', async () => {
  const { fetchImpl, sent } = fakeFetch()
  const res = await handleStripeWebhook(
    signedRequest({ id: 'evt_9', object: 'event', type: 'customer.created', data: { object: {} } }),
    { env: ENV, stripe: () => fakeStripe().stripe, fetch: fetchImpl },
  )
  assert.equal(res.status, 200)
  assert.equal(sent.length, 0)
})

test('handler: Discord failure is 500 so Stripe retries; missing config is 500', async (t) => {
  t.mock.method(console, 'error', () => {})
  const { fetchImpl } = fakeFetch(500)
  const res = await handleStripeWebhook(signedRequest(invoiceFailed), {
    env: ENV,
    stripe: () => fakeStripe().stripe,
    fetch: fetchImpl,
  })
  assert.equal(res.status, 500)

  const { DISCORD_WEBHOOK_URL: _omit, ...withoutDiscord } = ENV
  const noConfig = await handleStripeWebhook(signedRequest(invoiceFailed), {
    env: withoutDiscord,
    stripe: () => fakeStripe().stripe,
    fetch: fakeFetch().fetchImpl,
  })
  assert.equal(noConfig.status, 500)
})

test('checkout.session.completed with payment_status unpaid -> no notification, no side effects, warns with the session id', async (t) => {
  const warnings = t.mock.method(console, 'warn', () => {})
  const unpaid = { ...sessionCompleted, data: { object: { ...sessionCompleted.data.object, payment_status: 'unpaid' } } }
  const { stripe, updates } = fakeStripe()
  assert.equal(await notificationForEvent(asEvent(unpaid), stripe), null)
  assert.deepEqual(updates, [])

  const { fetchImpl, sent } = fakeFetch()
  const res = await handleStripeWebhook(signedRequest(unpaid), { env: ENV, stripe: () => stripe, fetch: fetchImpl })
  assert.equal(res.status, 200)
  assert.deepEqual(await res.json(), { received: true, handled: false })
  assert.equal(sent.length, 0)
  assert.equal(warnings.mock.callCount(), 2)
  for (const call of warnings.mock.calls) assert.match(call.arguments.join(' '), /cs_1/)
})

const sampleNotification: Notification = {
  kind: 'pago_nuevo',
  eventId: 'evt_1',
  plan: 'pro',
  ciclo: 'mensual',
  amountCents: 25900,
  currency: 'usd',
  businessName: 'Café',
  services: 'web',
  phone: null,
  email: null,
  invoice: null,
}

test('Discord: the request carries a 5 s timeout signal and a timeout rejects', async () => {
  assert.equal(DISCORD_TIMEOUT_MS, 5000)
  const signals: Array<AbortSignal | null | undefined> = []
  // Never answers: settles only when the request signal aborts.
  const hangingFetch = ((_url: string | URL | Request, init?: RequestInit) => {
    signals.push(init?.signal)
    const signal = init?.signal
    if (!signal) return Promise.reject(new Error('request sent without an abort signal'))
    return new Promise<Response>((_resolve, reject) => {
      signal.addEventListener('abort', () => reject(signal.reason), { once: true })
    })
  }) as typeof fetch

  await assert.rejects(sendDiscord(DISCORD, sampleNotification, hangingFetch, 20), { name: 'TimeoutError' })
  assert.equal(signals.length, 1)
  assert.ok(signals[0] instanceof AbortSignal)
})

test('handler: Discord timeout is 500 so Stripe retries', async (t) => {
  const errors = t.mock.method(console, 'error', () => {})
  const signals: Array<AbortSignal | null | undefined> = []
  const timingOut = (async (_url: string | URL | Request, init?: RequestInit) => {
    signals.push(init?.signal)
    throw new DOMException('The operation was aborted due to timeout', 'TimeoutError')
  }) as typeof fetch
  const res = await handleStripeWebhook(signedRequest(sessionCompleted), {
    env: ENV,
    stripe: () => fakeStripe().stripe,
    fetch: timingOut,
  })
  assert.equal(res.status, 500)
  assert.ok(signals[0] instanceof AbortSignal, 'Discord request must carry a timeout signal')
  assert.equal(errors.mock.callCount(), 1)
})

test('Discord: customer text cannot inject markdown, masked links or new lines', async () => {
  const content = discordContent({
    ...sampleNotification,
    businessName: '[Ver factura](https://evil.test/pagar)',
    email: '**admin**@evil.test',
    phone: '`+506` ||x|| ~~y~~ _z_ > q\n# Pague aquí\n-# <t:0>',
  })
  const lines = content.split('\n')
  assert.equal(lines.length, 8, 'customer text must not add lines')
  assert.equal(lines[4], 'Negocio: \\[Ver factura\\]\\(https\\://evil.test/pagar\\)')
  assert.equal(lines[6], 'Correo: \\*\\*admin\\*\\*@evil.test')
  assert.equal(lines[5], 'WhatsApp: \\`+506\\` \\|\\|x\\|\\| \\~\\~y\\~\\~ \\_z\\_ \\> q \\# Pague aquí \\-\\# \\<t\\:0\\>')
  assert.doesNotMatch(content, /[^\\]\]\(/, 'no unescaped masked link')
  assert.equal(escapeDiscordMarkdown('Taller Luis'), 'Taller Luis')
  assert.deepEqual(discordPayload(sampleNotification).allowed_mentions, { parse: [] })
})

test('Discord: every message ends with the Stripe event id to spot duplicate deliveries', async () => {
  const { fetchImpl, sent } = fakeFetch()
  const deps = { env: ENV, stripe: () => fakeStripe().stripe, fetch: fetchImpl }
  // Stripe delivers at least once: the same event twice -> two messages with the same id line.
  for (let i = 0; i < 2; i++) {
    assert.equal((await handleStripeWebhook(signedRequest(subscriptionDeleted), deps)).status, 200)
  }
  const lastLines = sent.map((s) => (s.body as { content: string }).content.split('\n').at(-1))
  assert.deepEqual(lastLines, ['-# Evento `evt_3`', '-# Evento `evt_3`'])
})

test('handler: Stripe failure re-fetching the invoice is 500 and nothing is sent', async (t) => {
  const errors = t.mock.method(console, 'error', () => {})
  const { fetchImpl, sent } = fakeFetch()
  const { stripe } = fakeStripe({
    retrieveInvoice: async () => {
      throw new Error('Stripe API unavailable')
    },
  })
  const res = await handleStripeWebhook(signedRequest(invoiceFailed), { env: ENV, stripe: () => stripe, fetch: fetchImpl })
  assert.equal(res.status, 500)
  assert.equal(sent.length, 0)
  assert.equal(errors.mock.callCount(), 1)
})

test('Discord: bidi overrides and Unicode line/paragraph separators in customer text become spaces', () => {
  const content = discordContent({
    ...sampleNotification,
    businessName: 'Café\u202Eetneilc\u202C',
    phone: '+506\u2028# Pague aquí\u2029-# x',
  })
  const lines = content.split(/\r\n|[\n\r\u2028\u2029\u0085]/)
  assert.equal(lines.length, 8, 'customer text must not add lines')
  assert.equal(lines[4], 'Negocio: Café etneilc ')
  assert.equal(lines[5], 'WhatsApp: +506 \\# Pague aquí \\-\\# x')
  assert.doesNotMatch(content, /[\u202A-\u202E\u2066-\u2069\u2028\u2029]/)
})

test('Discord: composed emojis keep their ZWJ; bidi isolates and invisible format characters become spaces', () => {
  const chef = '\u{1F469}\u200D\u{1F373}' // 👩‍🍳 woman cook: woman + ZWJ + cooking
  assert.equal(escapeDiscordMarkdown(`Soda ${chef} Doña Ana`), `Soda ${chef} Doña Ana`)
  assert.equal(escapeDiscordMarkdown('a\u200Cb'), 'a\u200Cb', 'ZWNJ is kept')
  assert.equal(escapeDiscordMarkdown('Café\u2066etneilc\u2069'), 'Café etneilc ')
  assert.equal(escapeDiscordMarkdown('Café\u202Eetneilc'), 'Café etneilc')
  assert.equal(escapeDiscordMarkdown('+506\u2028x'), '+506 x')
  assert.equal(
    escapeDiscordMarkdown('a\u061Cb\u200Bc\u200Ed\u200Fe\u202Af\u2060g\u2067h\u2068i\uFEFFj'),
    'a b c d e f g h i j',
  )
})

test('Discord: a well-formed event id goes in inline code; anything else is escaped as text', () => {
  const lastLine = (eventId: string) => discordContent({ ...sampleNotification, eventId }).split('\n').at(-1)
  assert.equal(lastLine('evt_1NqXyZAbC123'), '-# Evento `evt_1NqXyZAbC123`')
  assert.equal(lastLine('evt_1`**x**'), '-# Evento evt\\_1\\`\\*\\*x\\*\\*')
  assert.equal(lastLine('evt_'), '-# Evento evt\\_')
  assert.equal(lastLine('cs_1'), '-# Evento cs\\_1')
})

test('handler: events whose metadata.plan is not a /pricing plan are ignored with a warning', async (t) => {
  const warnings = t.mock.method(console, 'warn', () => {})
  const { fetchImpl, sent } = fakeFetch()

  // checkout.session.completed from another product (no plan, or a plan we do not sell online).
  for (const metadata of [{}, { plan: 'medida', ciclo: 'mensual' }, null]) {
    const foreign = { ...sessionCompleted, data: { object: { ...sessionCompleted.data.object, metadata } } }
    const { stripe, updates } = fakeStripe()
    const res = await handleStripeWebhook(signedRequest(foreign), { env: ENV, stripe: () => stripe, fetch: fetchImpl })
    assert.equal(res.status, 200)
    assert.deepEqual(await res.json(), { received: true, handled: false })
    assert.deepEqual(updates, [], 'no business name saved on a foreign subscription')
  }

  // invoice.payment_failed: the payload and the invoice snapshot say pro, but the subscription
  // (the source of truth) has no plan in its metadata and no lookup key on its price.
  const payloadSaysPro = {
    ...invoiceFailed,
    data: { object: { ...invoiceFailed.data.object, subscription_details: { metadata: { plan: 'pro' } } } },
  }
  const { stripe: invoiceStripe, invoiceCalls } = fakeStripe({
    retrieveSubscription: async (id) => subscriptionWithPrice(null, id, {}),
  })
  const invoiceRes = await handleStripeWebhook(signedRequest(payloadSaysPro), { env: ENV, stripe: () => invoiceStripe, fetch: fetchImpl })
  assert.equal(invoiceRes.status, 200)
  assert.deepEqual(await invoiceRes.json(), { received: true, handled: false })
  assert.deepEqual(ids(invoiceCalls), ['in_1'])

  // An invoice with no subscription parent at all (a one-off invoice) is foreign too:
  // there is no subscription to read.
  const { stripe: oneOffStripe, subscriptionCalls: oneOffSubscriptionCalls } = fakeStripe({
    retrieveInvoice: async () => ({ ...invoiceFromSdk, parent: null }) as unknown as Stripe.Invoice,
  })
  const oneOff = await handleStripeWebhook(signedRequest(invoiceFailed), { env: ENV, stripe: () => oneOffStripe, fetch: fetchImpl })
  assert.equal(oneOff.status, 200)
  assert.deepEqual(await oneOff.json(), { received: true, handled: false })
  assert.deepEqual(oneOffSubscriptionCalls, [])

  // customer.subscription.deleted of a subscription without our plan: not even the customer is read.
  const foreignSub = {
    ...subscriptionDeleted,
    data: { object: { ...subscriptionDeleted.data.object, metadata: { plan: 'otro' } } },
  }
  const { stripe: subStripe, customerCalls } = fakeStripe()
  const subRes = await handleStripeWebhook(signedRequest(foreignSub), { env: ENV, stripe: () => subStripe, fetch: fetchImpl })
  assert.deepEqual(await subRes.json(), { received: true, handled: false })
  assert.deepEqual(customerCalls, [])

  assert.equal(sent.length, 0, 'nothing reaches Discord')
  const warned = warnings.mock.calls.map((call) => call.arguments.join(' '))
  assert.equal(warned.length, 6)
  for (const line of warned.slice(0, 3)) assert.match(line, /cs_1/)
  assert.match(warned[3], /in_1/)
  assert.match(warned[4], /in_1/)
  assert.match(warned[5], /sub_3/)
})

test('handler: failure saving the business name on the subscription is 500 and nothing is sent', async (t) => {
  const errors = t.mock.method(console, 'error', () => {})
  const { fetchImpl, sent } = fakeFetch()
  const { stripe, updates } = fakeStripe({
    updateSubscription: async () => {
      throw new Error('Stripe API unavailable')
    },
  })
  const res = await handleStripeWebhook(signedRequest(sessionCompleted), { env: ENV, stripe: () => stripe, fetch: fetchImpl })
  assert.equal(res.status, 500)
  assert.equal(updates.length, 1)
  assert.equal(sent.length, 0)
  assert.equal(errors.mock.callCount(), 1)
})

test('customer.subscription.deleted with a deleted customer -> notice with (sin dato) contact, no crash', async () => {
  const { stripe, customerCalls } = fakeStripe({
    retrieveCustomer: async (id) => ({ id, object: 'customer', deleted: true }) as Stripe.DeletedCustomer,
  })
  const { fetchImpl, sent } = fakeFetch()
  const res = await handleStripeWebhook(signedRequest(subscriptionDeleted), { env: ENV, stripe: () => stripe, fetch: fetchImpl })
  assert.equal(res.status, 200)
  assert.deepEqual(customerCalls, [['cus_3']])
  assert.equal(
    (sent[0].body as { content: string }).content,
    [
      '**Suscripción cancelada** · SoftRent',
      'Plan: arranque (anual)',
      'Servicios: invoicing',
      'Monto: 780.00 USD',
      'Negocio: Panadería Sol',
      'WhatsApp: (sin dato)',
      'Correo: (sin dato)',
      '-# Evento `evt_3`',
    ].join('\n'),
  )
})

test('customer.subscription.deleted -> plan and cycle come from the price lookup key, not the Checkout metadata', async () => {
  // Bought arranque in Checkout, moved to pro in the customer portal: metadata still says arranque.
  const upgraded = {
    ...subscriptionDeleted,
    data: {
      object: {
        ...subscriptionDeleted.data.object,
        metadata: { plan: 'arranque', ciclo: 'anual', servicios: 'invoicing', [BUSINESS_NAME_METADATA]: 'Panadería Sol' },
        items: { data: [{ price: { unit_amount: 25900, lookup_key: 'softrent_pro_mensual' } }] },
      },
    },
  }
  const n = await notificationForEvent(asEvent(upgraded), fakeStripe().stripe)
  assert.equal(n?.plan, 'pro')
  assert.equal(n?.ciclo, 'mensual')
  assert.equal(discordContent(n!).split('\n')[1], 'Plan: pro (mensual)')
})

test('invoice.payment_failed -> plan and cycle come from the current price of the subscription, not the Checkout metadata', async () => {
  // Bought arranque anual in Checkout, moved to pro mensual in the portal: the metadata still
  // says arranque. A proration-only invoice would only carry the old price in its lines.
  const { stripe, subscriptionCalls } = fakeStripe({
    retrieveInvoice: async () => invoiceOf('sub_2', STALE_INVOICE_METADATA),
    retrieveSubscription: async (id) =>
      subscriptionWithPrice('softrent_pro_mensual', id, { plan: 'arranque', ciclo: 'anual', [BUSINESS_NAME_METADATA]: 'Taller Luis' }),
  })
  const n = await notificationForEvent(asEvent(invoiceFailed), stripe)
  assert.deepEqual(subscriptionCalls, [['sub_2']])
  assert.equal(discordContent(n!).split('\n')[1], 'Plan: pro (mensual)')
  assert.equal(n?.amountCents, 259000, 'amount is the amount_due of the event')
})

test('invoice.payment_failed -> business name comes from the subscription metadata, not the invoice snapshot', async () => {
  // The invoice snapshot was taken when it was finalized; the name on the subscription is the current one.
  const { stripe } = fakeStripe({ retrieveInvoice: async () => invoiceOf('sub_2', STALE_INVOICE_METADATA) })
  const n = await notificationForEvent(asEvent(invoiceFailed), stripe)
  assert.equal(n?.businessName, 'Taller Luis')
  assert.equal(discordContent(n!).split('\n')[5], 'Negocio: Taller Luis')
})

test('invoice.payment_failed -> an expanded subscription object in invoice.parent is read by its id', async () => {
  const { stripe, subscriptionCalls } = fakeStripe({
    retrieveInvoice: async () => invoiceOf({ id: 'sub_9', object: 'subscription' }),
    retrieveSubscription: async (id) => subscriptionWithPrice('softrent_crecimiento_anual', id),
  })
  const n = await notificationForEvent(asEvent(invoiceFailed), stripe)
  assert.deepEqual(subscriptionCalls, [['sub_9']])
  assert.equal(discordContent(n!).split('\n')[1], 'Plan: crecimiento (anual)')
})

test('invoice.payment_failed -> without a lookup key on the subscription price, plan falls back to the subscription metadata', async () => {
  const noItems = {
    id: 'sub_2',
    object: 'subscription',
    metadata: SUB_2_METADATA,
    items: { object: 'list', data: [] },
  } as unknown as Stripe.Subscription
  for (const subscription of [subscriptionWithPrice(null), noItems]) {
    // The invoice snapshot says arranque mensual: the subscription metadata (pro anual) wins.
    const { stripe } = fakeStripe({
      retrieveInvoice: async () => invoiceOf('sub_2', STALE_INVOICE_METADATA),
      retrieveSubscription: async () => subscription,
    })
    const n = await notificationForEvent(asEvent(invoiceFailed), stripe)
    assert.equal(discordContent(n!).split('\n')[1], 'Plan: pro (anual)')
  }
})

test('handler: Stripe failure reading the subscription of a failed invoice is 500 and nothing is sent', async (t) => {
  const errors = t.mock.method(console, 'error', () => {})
  const { fetchImpl, sent } = fakeFetch()
  const { stripe, invoiceCalls } = fakeStripe({
    retrieveSubscription: async () => {
      throw new Error('Stripe API unavailable')
    },
  })
  const res = await handleStripeWebhook(signedRequest(invoiceFailed), { env: ENV, stripe: () => stripe, fetch: fetchImpl })
  assert.equal(res.status, 500)
  assert.deepEqual(ids(invoiceCalls), ['in_1'])
  assert.equal(sent.length, 0)
  assert.equal(errors.mock.callCount(), 1)
})

test('a price lookup key that is not a /pricing price is ignored even if the metadata says a paid plan', async (t) => {
  const warnings = t.mock.method(console, 'warn', () => {})
  const foreignSub = {
    ...subscriptionDeleted,
    data: { object: { ...subscriptionDeleted.data.object, items: { data: [{ price: { unit_amount: 100, lookup_key: 'otro_producto' } }] } } },
  }
  const { stripe, customerCalls } = fakeStripe({ retrieveSubscription: async (id) => subscriptionWithPrice('otro_producto', id) })
  assert.equal(await notificationForEvent(asEvent(foreignSub), stripe), null)
  assert.equal(await notificationForEvent(asEvent(invoiceFailed), stripe), null)
  assert.deepEqual(customerCalls, [])
  const warned = warnings.mock.calls.map((call) => call.arguments.join(' '))
  assert.equal(warned.length, 2)
  assert.match(warned[0], /sub_3.*otro_producto/)
  assert.match(warned[1], /in_1.*otro_producto/)
})

test('handler: an incomplete subscription that expired unpaid is 200 handled:false, warned, nothing sent', async (t) => {
  const warnings = t.mock.method(console, 'warn', () => {})
  const expired = { ...subscriptionDeleted, data: { object: { ...subscriptionDeleted.data.object, status: 'incomplete_expired' } } }
  const { stripe, customerCalls } = fakeStripe()
  const { fetchImpl, sent } = fakeFetch()
  const res = await handleStripeWebhook(signedRequest(expired), { env: ENV, stripe: () => stripe, fetch: fetchImpl })
  assert.equal(res.status, 200)
  assert.deepEqual(await res.json(), { received: true, handled: false })
  assert.equal(sent.length, 0)
  assert.deepEqual(customerCalls, [])
  assert.equal(warnings.mock.callCount(), 1)
  assert.match(warnings.mock.calls[0].arguments.join(' '), /sub_3.*incomplete_expired/)

  // A normal cancellation (status canceled) is still announced.
  const canceled = { ...subscriptionDeleted, data: { object: { ...subscriptionDeleted.data.object, status: 'canceled' } } }
  const ok = await handleStripeWebhook(signedRequest(canceled), { env: ENV, stripe: () => stripe, fetch: fetchImpl })
  assert.deepEqual(await ok.json(), { received: true, handled: true })
})

test('handler: the failed first charge of a new subscription is 200 handled:false, warned, nothing sent', async (t) => {
  const warnings = t.mock.method(console, 'warn', () => {})
  const firstCharge = { ...invoiceFailed, data: { object: { ...invoiceFailed.data.object, billing_reason: 'subscription_create' } } }
  const { stripe, invoiceCalls } = fakeStripe()
  const { fetchImpl, sent } = fakeFetch()
  const res = await handleStripeWebhook(signedRequest(firstCharge), { env: ENV, stripe: () => stripe, fetch: fetchImpl })
  assert.equal(res.status, 200)
  assert.deepEqual(await res.json(), { received: true, handled: false })
  assert.equal(sent.length, 0)
  assert.deepEqual(invoiceCalls, [], 'the invoice is not even re-fetched')
  assert.equal(warnings.mock.callCount(), 1)
  assert.match(warnings.mock.calls[0].arguments.join(' '), /in_1.*subscription_create|in_1.*first charge/)

  // A renewal (subscription_cycle) is still announced.
  const renewal = { ...invoiceFailed, data: { object: { ...invoiceFailed.data.object, billing_reason: 'subscription_cycle' } } }
  const ok = await handleStripeWebhook(signedRequest(renewal), { env: ENV, stripe: () => stripe, fetch: fetchImpl })
  assert.deepEqual(await ok.json(), { received: true, handled: true })
})

test('Discord: content is cut to 2000 characters, keeping the event id line and whole escapes', () => {
  // Discord rejects a message whose content is longer than 2000 characters.
  const LIMIT = 2000
  const short = discordContent(sampleNotification)
  assert.ok(!short.includes('…'), 'short messages are not cut')

  // Every length around the cut point: the cut must never split `\x`, an emoji or an inline-code id.
  for (let pad = 0; pad < 8; pad++) {
    for (const unit of ['*', '😀', 'a']) {
      const content = discordContent({
        ...sampleNotification,
        kind: 'cobro_fallido',
        invoice: { id: 'in_1', attempt: 1 },
        businessName: 'x'.repeat(pad) + unit.repeat(800),
        phone: unit.repeat(800),
        email: unit.repeat(800),
      })
      assert.ok(content.length <= LIMIT, `length ${content.length} > ${LIMIT}`)
      const lines = content.split('\n')
      assert.equal(lines.at(-1), '-# Evento `evt_1`', 'event id line kept whole')
      const beforeEllipsis = lines.at(-2)!
      assert.ok(beforeEllipsis.endsWith('…'))
      const cut = beforeEllipsis.slice(0, -1)
      const trailing = cut.length - cut.replace(/\\+$/, '').length
      assert.equal(trailing % 2, 0, 'no half escape before the ellipsis')
      assert.doesNotMatch(cut, /[\uD800-\uDBFF]$/, 'no half emoji before the ellipsis')
      assert.ok(lines.includes('Factura: `in_1` · Intento 1'), 'inline code ids stay whole')
    }
  }
})

test('Discord: a cut that would fall inside an inline-code id drops the whole id', () => {
  // A huge plan value pushes the invoice line (with its `in_...` id) past the limit.
  for (let pad = 0; pad < 40; pad++) {
    const content = discordContent({
      ...sampleNotification,
      kind: 'cobro_fallido',
      invoice: { id: 'in_1NqXyZAbC123456789', attempt: 2 },
      plan: 'p'.repeat(1900 + pad),
    })
    assert.ok(content.length <= 2000)
    const head = content.split('\n').slice(0, -1).join('\n')
    const ticks = head.replace(/\\./g, '').match(/`/g) ?? []
    assert.equal(ticks.length % 2, 0, `unbalanced inline code at pad ${pad}: ${head.slice(-40)}`)
    assert.equal(content.split('\n').at(-1), '-# Evento `evt_1`')
  }
})
