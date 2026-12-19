import type { PreguntaFrecuente } from '../types'

/* English version of content/faq.ts. Same order and meaning. */

export const faq: PreguntaFrecuente[] = [
  {
    pregunta: 'Is there a free trial?',
    respuesta:
      'No. Instead of a trial, you can walk through the public demos and talk to the assistant on this site. That way you see the product working before you decide.',
  },
  {
    pregunta: 'Who sets everything up?',
    respuesta:
      'We do. SoftRent is not an app you install and configure on your own: we talk, we understand your business and we leave it up and running.',
  },
  {
    pregunta: 'How long does implementation take?',
    respuesta:
      'An appointments, orders or services system is usually live within 5 to 15 business days after your plan payment (or proposal approval, if custom) and receipt of your business information. We confirm the exact date when we start.',
  },
  {
    pregunta: 'How are plans paid and which payment methods do you accept?',
    respuesta:
      'The 1, 2 and 3 service plans are purchased online from this page: you pay by credit or debit card (Visa, Mastercard and American Express) in USD, with secure payment by Stripe, and your subscription starts right away. Implementation and custom plans are paid after you approve your proposal, by invoice, payment link or bank transfer.',
  },
  {
    pregunta: 'Do prices include VAT?',
    respuesta:
      'No. Published prices in CRC and USD do not include VAT (13% in Costa Rica where applicable). The one-time implementation fee is itemized and approved separately in your proposal.',
  },
  {
    pregunta: 'What happens if I cancel or request a refund?',
    respuesta:
      'You can cancel your subscription at any time by writing to support@softrent.dev before your next billing date, and you keep access until the end of the paid period. Implementation payments are refunded 100% if you cancel before setup begins; all terms and timelines are detailed in our refund policy.',
    enlace: { texto: 'Read refund policy', to: '/refunds' },
  },
  {
    pregunta: 'Can I use my current WhatsApp number?',
    respuesta:
      'Yes. Your number is connected to WhatsApp Business and your customers keep writing to the same number as always.',
  },
  {
    pregunta: 'What kind of businesses do you work with?',
    respuesta:
      'Barbershops and salons, veterinary clinics, tattoo studios, medical and dental offices, repair shops and small service businesses that sell or book through WhatsApp and the web.',
  },
  {
    pregunta: 'Is my data and my customers’ data safe?',
    respuesta:
      'Yes. We handle data under Costa Rica’s Law 8968 on personal data protection, with daily backups, encryption in transit and role-based access. Full card details are never stored on our servers.',
  },
  {
    pregunta: 'Can I change plans later?',
    respuesta: 'Yes, you can upgrade or downgrade at any time; the change shows up on your next invoice.',
  },
  {
    pregunta: 'What if the assistant doesn’t know the answer?',
    respuesta:
      'It says so and hands the message to a person. It never makes up prices or features that are not in your business information.',
  },
]
