import { articulos as articulosEs, type Articulo } from '../blog'

/* English version of content/blog.ts. Slugs and dates come from the
 * Spanish file; internal links point to /en/... pages. */

type Textos = Pick<Articulo, 'titulo' | 'seoTitulo' | 'descripcion' | 'categoria' | 'cuerpo'>

const textos: Record<string, Textos> = {
  'automate-whatsapp-bookings': {
    seoTitulo: 'Automate WhatsApp bookings: a practical guide',
    titulo: 'How to automate WhatsApp bookings without losing the personal touch',
    descripcion:
      'A practical guide for appointment-based businesses in Costa Rica: what to automate in WhatsApp bookings, what to leave to a person and how to get started.',
    categoria: 'Bookings',
    cuerpo: [
      {
        tipo: 'p',
        texto:
          'In Costa Rica, many customers of a barbershop, a salon or a vet clinic don’t call: they write on WhatsApp. It’s convenient for them, but for the business it means one conversation per appointment, often after hours and almost always while you’re serving someone else.',
      },
      {
        tipo: 'p',
        texto:
          'Automating bookings is not about replacing the personal touch. It’s about taking the repetitive parts of every conversation off the owner’s plate so their time goes to what really needs a person.',
      },
      { tipo: 'h2', texto: 'Which parts of a booking always repeat' },
      { tipo: 'p', texto: 'If you look at a week of chats, almost every booking conversation has the same shape:' },
      {
        tipo: 'lista',
        ordenada: true,
        items: [
          'The customer asks if there’s an opening on a given day or time.',
          'Someone checks the calendar and offers options.',
          'The customer picks one and gives their name or their pet’s.',
          'Someone writes down the appointment and confirms.',
          'A day before, someone sends a reminder, and if the customer can’t make it, it all starts over.',
        ],
      },
      {
        tipo: 'p',
        texto:
          'None of those steps requires judgment: they require knowing which slots are free. That’s exactly what a system does well, at any hour and without mixing up the day.',
      },
      { tipo: 'h2', texto: 'What’s worth automating' },
      {
        tipo: 'lista',
        items: [
          'Answering whether there’s an opening, with the times that are actually free.',
          'Taking the customer’s details and putting the appointment on the calendar.',
          'Confirming the appointment in writing, so there’s no doubt about the time.',
          'Sending reminders before the appointment.',
          'Offering another time when the customer says they can’t make it, and freeing the previous one.',
          'Answering frequent questions: prices, address, hours, payment methods.',
        ],
      },
      { tipo: 'h2', texto: 'What should stay in a person’s hands' },
      {
        tipo: 'p',
        texto:
          'A good system knows when not to answer. Complaints, sensitive cases (a sick pet, an upset customer) and any question that isn’t in the business information should go to a person. The rule is simple: if the assistant doesn’t know something for sure, it says so and alerts the owner. It should never make up a price or promise a service the business doesn’t offer.',
      },
      {
        tipo: 'nota',
        texto:
          'A good test before hiring any system: ask it about something your business doesn’t do. If it makes up an answer instead of saying it doesn’t know, it isn’t ready to talk to your customers.',
      },
      { tipo: 'h2', texto: 'Keep your same WhatsApp number' },
      {
        tipo: 'p',
        texto:
          'Your customers already have your number saved. Changing it means losing everyone who doesn’t hear about the change. With WhatsApp Business you can connect the number you already use, so your customers keep writing to the same place as always.',
      },
      { tipo: 'h2', texto: 'How to get started in a week' },
      {
        tipo: 'lista',
        ordenada: true,
        items: [
          'Write down your services, how long each one takes and its price.',
          'Define your real hours, including breaks and the days you’re closed.',
          'Gather the ten questions you get most often by chat, with their answers.',
          'Decide which cases should always reach you.',
          'Test the system by posing as a customer before turning it on.',
        ],
      },
      { tipo: 'h2', texto: 'How SoftRent handles it' },
      {
        tipo: 'p',
        texto:
          'SoftRent Appointments replies on WhatsApp and on your website, books only into open slots, sends reminders and reschedules when the customer can’t make it. We set it up with your business information. You can try the [public demo](/en/demos) or see all the [scheduling solutions](/en/solutions/scheduling).',
      },
    ],
  },
  'reduce-no-shows-with-reminders': {
    seoTitulo: 'How to reduce no-shows with reminders',
    titulo: 'How to reduce missed appointments with automatic reminders',
    descripcion:
      'Why customers miss appointments and how to prevent it: when to send reminders, what to say in them and how to reschedule without making phone calls.',
    categoria: 'Bookings',
    cuerpo: [
      {
        tipo: 'p',
        texto:
          'A missed appointment costs twice: the revenue from that slot and from another customer who could have used it. In small businesses, where the calendar is the product, a few no-shows a week add up by the end of the month.',
      },
      { tipo: 'h2', texto: 'Why customers don’t show up' },
      { tipo: 'p', texto: 'It’s rarely bad intent. The most common reasons are three:' },
      {
        tipo: 'lista',
        items: [
          'They forgot: the appointment was booked days or weeks ago.',
          'Something came up and letting you know feels awkward or takes effort.',
          'They aren’t sure about the time or place and don’t want to ask again.',
        ],
      },
      {
        tipo: 'p',
        texto: 'All three are solved the same way: a timely message that makes it very easy to confirm, or very easy to change the appointment.',
      },
      { tipo: 'h2', texto: 'When to send reminders' },
      {
        tipo: 'p',
        texto:
          'Two moments work well: one the day before, so the customer can rearrange their plans, and another a few hours before, as a final notice. With a single very early reminder the customer forgets, and with a single very late one there’s no time to fill the slot.',
      },
      { tipo: 'h2', texto: 'What a good reminder should say' },
      {
        tipo: 'lista',
        items: [
          'The customer’s name and the service.',
          'The exact day and time, with no abbreviations that could cause confusion.',
          'The address or a map link.',
          'How to confirm with a single reply.',
          'How to change the appointment without having to call.',
        ],
      },
      {
        tipo: 'nota',
        texto:
          'The last point matters most. If changing an appointment requires calling during office hours, the customer who can’t make it simply doesn’t show up.',
      },
      { tipo: 'h2', texto: 'The step almost nobody automates: rescheduling' },
      {
        tipo: 'p',
        texto:
          'Many systems send the reminder, but when the customer replies “I can’t make it,” the conversation lands back in the owner’s hands. That’s where the reminder loses its value. Ideally, in the same conversation, the customer gets other open times, picks one, and the previous slot becomes available for someone else.',
      },
      { tipo: 'h2', texto: 'How to measure whether it works' },
      {
        tipo: 'p',
        texto:
          'Before turning on reminders, count for two weeks how many appointments are missed without notice. After turning them on, count again. Also track how many appointments were rescheduled: each one is a slot that would otherwise have been lost.',
      },
      { tipo: 'h2', texto: 'How SoftRent handles it' },
      {
        tipo: 'p',
        texto:
          'SoftRent Appointments sends reminders 24 hours and 2 hours before each appointment. If the customer replies that they can’t make it, the assistant offers another slot and frees the previous one, no calls needed. See how it works on the [scheduling](/en/solutions/scheduling) page or the [appointment-based businesses](/en/industries/appointments) page.',
      },
    ],
  },
  'digital-payments-without-losing-control': {
    seoTitulo: 'Take digital payments without losing control',
    titulo: 'Taking digital payments and transfers without losing control: a guide for businesses',
    descripcion:
      'How to organize card, payment-link and transfer payments in your business: what to ask for, how to verify each payment and how to reconcile daily.',
    categoria: 'Payments',
    cuerpo: [
      {
        tipo: 'p',
        texto:
          'Payment links and bank transfers have become one of the most convenient ways for customers to pay from their phone. For the business, though, every payment is one more message to check, match to an order or appointment and add up at the end of the day.',
      },
      {
        tipo: 'p',
        texto:
          'The problem isn’t the payment method. It’s collecting payments without a process: transfers that arrive with no reference, screenshots nobody checks against the account and a register that doesn’t balance.',
      },
      { tipo: 'h2', texto: 'Always ask for a reference' },
      {
        tipo: 'p',
        texto:
          'When you send a payment link or transfer details, say what to write in the reference field: the order number, the customer’s name or the appointment date. Without a reference, a payment of a common amount could belong to anyone.',
      },
      { tipo: 'h2', texto: 'Verify in your account, not on the screenshot' },
      {
        tipo: 'p',
        texto:
          'A screenshot is easy to forward or edit. The only real confirmation is seeing the deposit in your payment gateway or bank statement. If your volume is low, check payment by payment; if it’s high, set two or three fixed times a day to reconcile.',
      },
      {
        tipo: 'nota',
        texto:
          'A simple rule for the team: no order is handed over and no appointment is marked as paid until the deposit shows up in the account.',
      },
      { tipo: 'h2', texto: 'Keep a record of every payment' },
      { tipo: 'p', texto: 'For each payment, record at least:' },
      {
        tipo: 'lista',
        items: ['Date and time.', 'Amount.', 'Name of the person who paid.', 'The order, appointment or invoice it belongs to.', 'Who verified it in the account.'],
      },
      {
        tipo: 'p',
        texto:
          'With that record, any customer question (“but I already paid you”) is settled in seconds, and closing the day no longer depends on someone’s memory.',
      },
      { tipo: 'h2', texto: 'Reconcile the register every day' },
      {
        tipo: 'p',
        texto:
          'At closing, separate what was collected in cash, by card and by bank transfer, and compare it with what was sold. A difference reviewed the same day gets found; one left for the end of the month gets lost.',
      },
      { tipo: 'h2', texto: 'Don’t forget the invoice' },
      {
        tipo: 'p',
        texto:
          'A digital or transfer payment is still a sale. If your business issues electronic invoices, every payment needs its receipt. Connecting your payment records to invoicing avoids copying data by hand and forgetting receipts.',
      },
      { tipo: 'h2', texto: 'How SoftRent handles it' },
      {
        tipo: 'p',
        texto:
          'In SoftRent, the assistant sends the payment link or instructions, reads the receipt and leaves it ready to review. At the end of the day, it closes the register with one message and sends you the summary. See the [payments and cash solutions](/en/solutions/payments-and-cash) or the [order-based businesses](/en/industries/orders) page.',
      },
    ],
  },
}

export const articulos: Articulo[] = articulosEs.map((a) => ({ ...a, ...textos[a.slug] }))

/** Newest first. */
export const articulosOrdenados = [...articulos].sort((a, b) => b.publicado.localeCompare(a.publicado))

export function articuloPorSlug(slug: string | undefined): Articulo | undefined {
  return articulos.find((a) => a.slug === slug)
}

/** "November 28, 2026", independent of time zone. */
export function fechaLarga(iso: string): string {
  const meses = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
  const [a, m, d] = iso.split('-').map(Number)
  return `${meses[m - 1]} ${d}, ${a}`
}
