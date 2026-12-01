import { demos as demosEs } from '../demos'
import type { Demo, DemoId } from '../types'

/* English version of content/demos.ts. URLs, states and plans come from
 * the Spanish file; only the text changes. */

type Textos = Pick<Demo, 'nombre' | 'industria' | 'resumen' | 'impacto' | 'resuelve' | 'funciones' | 'iaIncluida'> & {
  recorrido?: string[]
}

const textos: Record<DemoId, Textos> = {
  citas: {
    nombre: 'SoftRent Appointments',
    industria: 'Barbershops, salons, vet clinics, tattoo studios and medical offices',
    recorrido: [
      'Book an appointment as if you were a customer',
      'Find it in the business calendar',
      'Ask the assistant about available times',
    ],
    resumen: 'Your customers book on their own, based on real availability, and get an automatic reminder.',
    impacto: 'A full calendar without losing your morning answering messages one by one.',
    resuelve: ['I lose appointments because I don’t reply in time', 'The schedule lives in a notebook or in someone’s head'],
    funciones: [
      'Online and WhatsApp booking',
      'Automatic reminders 24 hours and 2 hours before',
      'Appointment confirmations in a single window',
    ],
    iaIncluida: ['Answers your business’s frequent questions at any hour', 'Books only within the hours that are truly available'],
  },
  pedidos: {
    nombre: 'SoftRent Orders',
    industria: 'Small shops that sell through WhatsApp',
    resumen: 'Every order that arrives on WhatsApp is recorded, confirmed and charged without writing anything down.',
    impacto: 'Zero orders lost between chats and fewer forgotten payments.',
    resuelve: ['Orders get lost between WhatsApp chats', 'You forget to charge or record what was already delivered'],
    funciones: [
      'WhatsApp orders with automatic confirmation',
      'Payment request with SINPE instructions',
      'Order history per customer',
    ],
    iaIncluida: ['Takes the order by chatting with the customer', 'Reads the SINPE receipt and leaves it ready to review'],
  },
  servicios: {
    nombre: 'SoftRent Services',
    industria: 'Repair shops and on-site technicians',
    resumen: 'Every visit has its date, its technician and its receipt, from booking to close.',
    impacto: 'Every visit is charged and closed the same day, without chasing paperwork.',
    resuelve: ['Invoices go out late or not at all', 'Nobody knows which visit is still pending'],
    funciones: ['Visits with date, owner and status', 'Quotes approved by link', 'Receipt when each visit is closed'],
    iaIncluida: ['Builds the quote from the conversation', 'Sums up the week in plain language'],
  },
}

export const demos: Demo[] = demosEs.map((d) => ({ ...d, ...textos[d.id] }))

export function demoPorId(id: string): Demo | undefined {
  return demos.find((d) => d.id === id)
}
