/*
 * Vercel Function: POST /api/checkout -> { url } de Stripe Checkout.
 * La lógica vive en src/server/checkout.ts.
 */
import { handleCheckout } from '../src/server/checkout.js'
import { createStripe } from '../src/server/stripe-client.js'

export function POST(request: Request): Promise<Response> {
  return handleCheckout(request, { env: process.env, stripe: createStripe })
}
