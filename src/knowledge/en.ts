import type { DemoId } from '../content/types'
import { contacto } from '../content/contacto'
import { proceso } from '../content/en/proceso'
import type { ModuloCore, SubmoduloDemo } from './types'

/*
 * English chatbot knowledge: same structure as knowledge/index.ts.
 * Prices and process come from content/ (never written here).
 */

export const core: ModuloCore = {
  id: 'softrent',
  nombre: 'SoftRent',
  queEs:
    'SoftRent designs and implements B2B systems with AI for service businesses: bookings, WhatsApp and web customer service, payments and invoicing. We build it ourselves in 5 to 15 business days and you control everything from your phone.',
  proceso: proceso.map((paso) => ({ paso: paso.nombre, detalle: paso.softrentHace })),
  contacto: { correo: contacto.correo },
  noHace: [
    'Make up prices, features or demos that are not in the catalog',
    'Confirm payments without a person verifying them',
    'Give medical or veterinary diagnoses, or legal or financial advice',
    'Promise timelines or results SoftRent did not sign in the proposal',
  ],
}

export const submodulos: Record<DemoId, SubmoduloDemo> = {
  citas: {
    id: 'citas',
    descripcion:
      'About SoftRent Appointments: online booking, reminders and confirmations for salons, vet clinics, tattoo studios and medical offices.',
    preguntasFrecuentes: [
      {
        pregunta: 'Can I use my current WhatsApp number?',
        respuesta: 'Yes. Your number is connected to WhatsApp Business and your customers keep writing to the same number as always.',
      },
      {
        pregunta: 'What if two customers want the same slot?',
        respuesta: 'It can’t happen: the calendar only shows slots that are truly available, so nobody can book the same slot twice.',
      },
      {
        pregunta: 'Are reminders sent automatically?',
        respuesta: 'Yes. Every confirmed appointment gets a reminder 24 hours and 2 hours before, without you touching anything.',
      },
      {
        pregunta: 'Can I see the calendar from my phone?',
        respuesta: 'Yes, the whole system works from your phone: the day’s schedule, confirmations and anything that needs your attention.',
      },
    ],
    noHace: ['Card payments inside the demo', 'Changing confirmed appointments without a person approving it'],
  },
  pedidos: {
    id: 'pedidos',
    descripcion: 'About SoftRent Orders: recording, confirming and collecting payment for orders that arrive on WhatsApp.',
    preguntasFrecuentes: [
      {
        pregunta: 'How is an order recorded?',
        respuesta:
          'The customer writes their order on WhatsApp and the system records it with the products, the confirmation and the payment, without writing anything down.',
      },
      {
        pregunta: 'What if the customer pays by link or bank transfer?',
        respuesta: 'The assistant reads the payment receipt and leaves it ready for you to review and approve with one tap.',
      },
      {
        pregunta: 'Can I see a customer’s history?',
        respuesta: 'Yes, every customer has their order history, with amounts and dates, in a single window.',
      },
    ],
    noHace: ['Confirm payments without a person reviewing them', 'Send mass promotions without the customer’s consent'],
  },
  servicios: {
    id: 'servicios',
    descripcion: 'About SoftRent Services: visits for repair shops and technicians, with a quote and a receipt at close.',
    preguntasFrecuentes: [
      {
        pregunta: 'How does the quote by link work?',
        respuesta:
          'The assistant builds the quote from the conversation and sends it to the customer by link; the customer approves it and the visit is scheduled.',
      },
      {
        pregunta: 'Is the receipt generated automatically?',
        respuesta: 'Yes. When the visit is closed the receipt is generated, ready to send to the customer and for your month-end summary.',
      },
      {
        pregunta: 'Can I have several technicians with their own schedule?',
        respuesta: 'Yes, each visit has its owner, and you see in a single window what each technician has to do.',
      },
    ],
    noHace: ['Electronic invoicing inside the demo', 'Approve quotes above the amount you set'],
  },
}
