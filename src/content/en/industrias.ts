import { industrias as industriasEs, type Industria } from '../industrias'

/* English version of content/industrias.ts. Slugs, demos and niches come
 * from the Spanish file; only the text changes. */

type Textos = Omit<Industria, 'slug' | 'demo' | 'nicho'>

const textos: Record<string, Textos> = {
  appointments: {
    nombre: 'Appointments',
    descripcion: 'Online booking, confirmations and reminders. Your customer picks a time and the system protects the slot.',
    ejemplos: 'Barbershops, salons, small clinics and studios.',
    negocios: ['barbershops', 'beauty salons', 'veterinary clinics', 'tattoo studios', 'medical offices'],
    seoTitulo: 'AI appointment booking system for barbershops and salons',
    seoDescripcion:
      'AI booking system for appointment-based businesses in Costa Rica: online and WhatsApp booking, automatic reminders and self-service rescheduling.',
    h1: 'An appointment system that books while you work.',
    intro:
      'In an appointment-based business, every unanswered message is an empty slot on the calendar. SoftRent Appointments replies on WhatsApp and on your website, books only in the times that are truly free and reminds the customer so they show up.',
    dia: [
      { momento: '10:48 p.m.', texto: 'A customer writes on WhatsApp. The assistant offers tomorrow’s open slots and books the appointment.' },
      { momento: '8:00 a.m.', texto: 'You open with the day’s schedule ready and no pending messages from last night.' },
      { momento: '11:00 a.m.', texto: 'A customer can’t make it. They reply to the reminder, the assistant offers another time and frees up theirs.' },
      { momento: '6:00 p.m.', texto: 'You ask the system how the day went and it answers with your own numbers.' },
    ],
    preguntas: [
      {
        pregunta: 'Do my customers have to download an app?',
        respuesta: 'No. They book through WhatsApp or your website, just like they do today.',
      },
      {
        pregunta: 'When are reminders sent?',
        respuesta:
          '24 hours and 2 hours before the appointment. If the customer replies that they can’t make it, the assistant offers another slot and frees the previous one.',
      },
      {
        pregunta: 'Can I see the demo before deciding?',
        respuesta:
          'Yes. SoftRent Appointments has a public demo: you can book as a customer, find the appointment in the business calendar and ask the assistant about available times.',
      },
    ],
  },
  orders: {
    nombre: 'Orders',
    descripcion: 'The order arrives on WhatsApp, gets recorded and goes out with its receipt. No writing things down.',
    ejemplos: 'Restaurants, sodas (local diners) and auto parts shops.',
    negocios: ['restaurants', 'sodas (local diners)', 'auto parts shops', 'shops that sell on WhatsApp'],
    seoTitulo: 'AI WhatsApp ordering for restaurants and diners',
    seoDescripcion:
      'Take WhatsApp orders without writing them down: AI takes the order, confirms it, sends SINPE payment instructions and reads the payment receipt.',
    h1: 'WhatsApp orders: recorded, confirmed and paid.',
    intro:
      'When orders come in by chat, someone has to read them, write them down, add them up and collect payment, and during rush hours something gets lost. SoftRent Orders chats with the customer, records the order and leaves the payment ready to review.',
    dia: [
      { momento: '11:30 a.m.', texto: 'Several WhatsApp orders arrive at once. The assistant takes them by chatting, one by one.' },
      { momento: '11:32 a.m.', texto: 'Each customer gets their order confirmation and the SINPE Móvil instructions.' },
      { momento: '11:40 a.m.', texto: 'The receipts arrive. The system reads them and leaves them ready for you to review.' },
      { momento: '9:00 p.m.', texto: 'You close out the register with one message: the system reconciles payments and sends you the summary.' },
    ],
    preguntas: [
      {
        pregunta: 'Does the assistant know my products and prices?',
        respuesta: 'Yes. It works with your real catalog. If a price changes, you change it once and it updates at the register and on your website.',
      },
      {
        pregunta: 'Does it remember what a customer usually orders?',
        respuesta: 'Yes. The assistant remembers what each customer usually buys and takes the order by chatting.',
      },
      {
        pregunta: 'How do I know a SINPE payment is real?',
        respuesta: 'The system reads the receipt and leaves it ready to review. The final confirmation is always yours.',
      },
    ],
  },
  services: {
    nombre: 'Services',
    descripcion: 'Service visits with date, technician and status. Your customer knows when you’ll be there.',
    ejemplos: 'Repair shops, maintenance and cleaning.',
    negocios: ['repair shops', 'on-site technicians', 'maintenance companies', 'cleaning companies'],
    seoTitulo: 'Software for repair shops and on-site technical services',
    seoDescripcion:
      'Visits with date, technician and status, quotes approved by link and a receipt at close. AI software for repair shops and service businesses in Costa Rica.',
    h1: 'Every visit, with its technician, its date and its payment.',
    intro:
      'In a service business, work gets lost between calls, quotes sent by chat and invoices that go out late. SoftRent Services tracks every visit from start to finish: who goes, when, what was quoted and what is left to collect.',
    dia: [
      { momento: '8:15 a.m.', texto: 'A customer describes the problem on WhatsApp. The assistant builds the quote from the conversation.' },
      { momento: '8:30 a.m.', texto: 'The customer approves the quote from a link and the visit gets its date and technician.' },
      { momento: '2:00 p.m.', texto: 'The visit is closed and the customer gets their receipt right away.' },
      { momento: 'Friday', texto: 'The system sums up the week in plain language: visits done, pending, and payments to collect.' },
    ],
    preguntas: [
      {
        pregunta: 'How do I know which visits are still pending?',
        respuesta: 'Each visit has a date, an owner and a status. You see it in the dashboard or ask the system on WhatsApp.',
      },
      {
        pregunta: 'Can the customer approve the quote without calling?',
        respuesta: 'Yes. They receive a link with the quote and approve it from there.',
      },
      {
        pregunta: 'How are overdue invoices collected?',
        respuesta:
          'Every day the system checks which invoices are overdue and sends reminders at the right moment, each one more formal than the last.',
      },
    ],
  },
}

export const industrias: Industria[] = industriasEs.map((i) => ({ ...i, ...textos[i.slug] }))

export function industriaPorSlug(slug: string | undefined): Industria | undefined {
  return industrias.find((i) => i.slug === slug)
}
