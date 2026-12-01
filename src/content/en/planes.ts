import { planes as planesEs } from '../planes'
import type { Plan, PlanId } from '../types'

/* English version of content/planes.ts. Prices and routes come from the
 * Spanish file so both languages always show the same amounts. */

const textos: Record<PlanId, Pick<Plan, 'nombre' | 'paraQuien' | 'incluye' | 'cta'>> = {
  arranque: {
    nombre: '1 service',
    paraQuien: 'One thing, done right.',
    incluye: [
      'Pick 1: Website + Chatbot, bookings, payments or invoicing',
      'Up to 500 AI conversations per month',
      '1 automation included',
      'Chat and email support',
    ],
    cta: 'Start with 1 service',
  },
  crecimiento: {
    nombre: '2 services',
    paraQuien: 'The sweet spot for most businesses.',
    incluye: ['Pick 2 of the 4 services', 'Up to 1,500 AI conversations per month', '3 automations included', 'Weekly business summary'],
    cta: 'Start with 2 services',
  },
  pro: {
    nombre: '3 services',
    paraQuien: 'For businesses with a lot going on.',
    incluye: ['Pick 3 of the 4 services', 'Up to 4,000 AI conversations per month', '6 automations included', 'Priority support and monthly adjustments'],
    cta: 'Start with 3 services',
  },
  medida: {
    nombre: 'Custom',
    paraQuien: 'Processes that don’t fit a template.',
    incluye: ['Special integrations', 'Several departments in one system', 'Assistant tailored to your business', 'Dedicated support'],
    cta: 'Talk to us',
  },
}

export const planes: Plan[] = planesEs.map((p) => ({ ...p, ...textos[p.id] }))

export function planPorId(id: PlanId | string): Plan | undefined {
  return planes.find((p) => p.id === id)
}

/** Clear commercial and billing rules (English version of `reglas`). */
export const reglas = {
  iva: 'Published prices are shown in CRC or USD and do not include VAT (13% in Costa Rica where applicable).',
  implementacionUnica:
    'Initial implementation is a one-time payment: from ₡90,000 to ₡350,000 CRC (or its USD equivalent) depending on the scope approved in your proposal, with the option to spread it over 3 months.',
  entrega:
    'Delivery and implementation usually take 5 to 15 business days from proposal approval and receipt of your business information.',
  anual: 'Annual billing: equal to 10 months billed in advance (2 months free on every plan).',
  pagos:
    'We accept credit and debit cards (Visa, Mastercard and American Express) through invoices and encrypted payment links, plus SINPE Móvil and bank transfer in Costa Rica.',
  cancelacion:
    'You can cancel your subscription at any time before the next billing cycle with no penalty; your data is exported and delivered on request.',
  addOns: ['Additional automation', 'Additional WhatsApp number', 'Additional user'],
} as const

export { precioAnualMensual } from '../planes'
