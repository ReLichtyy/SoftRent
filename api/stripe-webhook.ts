/*
 * Vercel Function: POST /api/stripe-webhook (eventos de Stripe -> Discord).
 * La lógica vive en src/server/webhook.ts.
 */
import { createStripe } from '../src/server/stripe-client.js'
import { handleStripeWebhook } from '../src/server/webhook.js'

export function POST(request: Request): Promise<Response> {
  return handleStripeWebhook(request, { env: process.env, stripe: createStripe, fetch })
}
