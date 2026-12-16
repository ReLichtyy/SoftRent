import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  CHECKOUT_CLIENT_MESSAGES,
  CHECKOUT_ENDPOINT,
  CheckoutError,
  parsePortalUrl,
  startCheckout,
} from '../src/lib/checkout.ts'

const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })

async function rejection(promise: Promise<unknown>): Promise<CheckoutError> {
  try {
    await promise
  } catch (error) {
    assert.ok(error instanceof CheckoutError, `expected CheckoutError, got ${String(error)}`)
    return error
  }
  assert.fail('expected startCheckout to reject')
}

test('client: posts plan and cycle as JSON and returns the Checkout url', async (t) => {
  const fetchMock = t.mock.method(globalThis, 'fetch', async () =>
    jsonResponse({ url: 'https://checkout.stripe.com/c/pay/cs_test_1' }),
  )
  const url = await startCheckout({ plan: 'crecimiento', ciclo: 'anual', servicios: ['web', 'booking'], locale: 'es' })
  assert.equal(url, 'https://checkout.stripe.com/c/pay/cs_test_1')
  assert.equal(fetchMock.mock.callCount(), 1)
  const [endpoint, init] = fetchMock.mock.calls[0].arguments as [string, RequestInit]
  assert.equal(endpoint, CHECKOUT_ENDPOINT)
  assert.equal(init.method, 'POST')
  assert.deepEqual(JSON.parse(String(init.body)), { plan: 'crecimiento', ciclo: 'anual', servicios: ['web', 'booking'], locale: 'es' })
  assert.ok(init.signal instanceof AbortSignal)
})

test('client: server error message is shown as is, with its status', async (t) => {
  const message = 'El pago en línea no está disponible en este momento. Escríbanos y le ayudamos.'
  t.mock.method(globalThis, 'fetch', async () => jsonResponse({ error: message }, 503))
  const error = await rejection(startCheckout({ plan: 'pro', ciclo: 'mensual', servicios: ['web', 'booking', 'payments'], locale: 'es' }))
  assert.equal(error.message, message)
  assert.equal(error.status, 503)
})

test('client: non-JSON or empty error bodies fall back to the generic message', async (t) => {
  const bodies = [
    new Response('<html>Bad gateway</html>', { status: 502 }),
    jsonResponse({}, 500),
    jsonResponse({ error: '   ' }, 400),
  ]
  t.mock.method(globalThis, 'fetch', async () => bodies.shift()!)
  for (const status of [502, 500, 400]) {
    const error = await rejection(startCheckout({ plan: 'arranque', ciclo: 'mensual', servicios: ['web'], locale: 'es' }))
    assert.equal(error.message, CHECKOUT_CLIENT_MESSAGES.es.unexpected)
    assert.equal(error.status, status)
  }
})

test('client: network failure or timeout gives the connection message and keeps the cause', async (t) => {
  const cause = new TypeError('Failed to fetch')
  t.mock.method(globalThis, 'fetch', async () => {
    throw cause
  })
  const error = await rejection(startCheckout({ plan: 'pro', ciclo: 'anual', servicios: ['web', 'booking', 'payments'], locale: 'es' }))
  assert.equal(error.message, CHECKOUT_CLIENT_MESSAGES.es.network)
  assert.equal(error.status, null)
  assert.equal(error.cause, cause)
})

test('client: in English the fallback messages are in English', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => {
    throw new TypeError('Failed to fetch')
  })
  const error = await rejection(startCheckout({ plan: 'pro', ciclo: 'anual', servicios: ['web', 'booking', 'payments'], locale: 'en' }))
  assert.equal(error.message, CHECKOUT_CLIENT_MESSAGES.en.network)
})

test('client: a 200 without an https url is rejected instead of redirecting', async (t) => {
  const bodies = [jsonResponse({}), jsonResponse({ url: 'javascript:alert(1)' }), jsonResponse({ url: 'not a url' })]
  t.mock.method(globalThis, 'fetch', async () => bodies.shift()!)
  for (let i = 0; i < 3; i++) {
    const error = await rejection(startCheckout({ plan: 'pro', ciclo: 'anual', servicios: ['web', 'booking', 'payments'], locale: 'es' }))
    assert.equal(error.message, CHECKOUT_CLIENT_MESSAGES.es.unexpected)
  }
})

test('portal url: only an absolute https URL is shown', (t) => {
  const warn = t.mock.method(console, 'warn', () => {})
  assert.equal(parsePortalUrl(undefined), null)
  assert.equal(parsePortalUrl('  '), null)
  assert.equal(warn.mock.callCount(), 0)
  assert.equal(
    parsePortalUrl(' https://billing.stripe.com/p/login/test_123 '),
    'https://billing.stripe.com/p/login/test_123',
  )
  assert.equal(parsePortalUrl('http://billing.stripe.com/p/login/x'), null)
  assert.equal(parsePortalUrl('billing.stripe.com'), null)
  assert.equal(warn.mock.callCount(), 2)
})
