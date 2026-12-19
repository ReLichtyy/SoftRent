import { test } from 'node:test'
import assert from 'node:assert/strict'
import { portalUrlBuildWarning } from '../vite.config.ts'

test('build: a missing or blank VITE_STRIPE_PORTAL_URL gives a warning (the build does not fail)', () => {
  for (const value of [undefined, '', '   ']) {
    assert.match(portalUrlBuildWarning({ VITE_STRIPE_PORTAL_URL: value }) ?? '', /VITE_STRIPE_PORTAL_URL is not set/)
  }
  assert.equal(portalUrlBuildWarning({ VITE_STRIPE_PORTAL_URL: 'https://billing.stripe.com/p/login/test_x' }), null)
})
