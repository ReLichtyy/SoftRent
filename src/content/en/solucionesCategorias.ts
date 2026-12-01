import type { CategoriaDetalle } from '../solucionesCategorias'
import type { SolucionCategoria } from '../types'

/* English version of content/solucionesCategorias.ts. */

export const categoriasDetalle: Record<SolucionCategoria, CategoriaDetalle> = {
  scheduling: {
    seoTitulo: 'AI appointment scheduling over WhatsApp and phone',
    seoDescripcion:
      'An online calendar that replies at night, answers calls and reschedules from the reminder. AI appointment system for businesses in Costa Rica.',
    h1: 'Your calendar, handled at any hour.',
    intro:
      'Late-night messages, calls that come in while you’re with a client and customers who can’t make it: SoftRent handles them on its own and puts every appointment on your calendar, without you having to drop what you’re doing.',
    preguntas: [
      {
        pregunta: 'Can the AI book times that are already taken?',
        respuesta:
          'No. It only offers the slots that are actually free on your calendar, and if a customer cancels, the slot becomes available again.',
      },
      {
        pregunta: 'What about urgent calls?',
        respuesta:
          'The voice receptionist answers common questions and books appointments, but if it detects an emergency it transfers the call to you. Every call is recorded and transcribed.',
      },
      {
        pregunta: 'Are reminders sent automatically?',
        respuesta:
          'Yes. And if the customer replies that they can’t make it, the AI offers another slot and frees the previous one, without anyone having to call.',
      },
    ],
  },
  'chat-and-web': {
    seoTitulo: 'AI chatbot for WhatsApp and your website',
    seoDescripcion:
      'An AI chat that takes orders, books and collects payment in the same conversation, on WhatsApp and on your website, with your business’s real information.',
    h1: 'A chat that doesn’t just reply: it gets things done.',
    intro:
      'Most chatbots answer the basics and tell the customer to call. SoftRent’s knows your calendar, your products and your prices: it takes the order, books the appointment and collects payment, on WhatsApp or on your website.',
    preguntas: [
      {
        pregunta: 'Can it make up prices or answers?',
        respuesta:
          'No. It only answers with your business information. If it doesn’t know something, it says so and hands the conversation to a person.',
      },
      {
        pregunta: 'Does it work with my current WhatsApp number?',
        respuesta:
          'Yes. Your number is connected to WhatsApp Business and your customers keep writing to the same number as always.',
      },
      {
        pregunta: 'I already have a chatbot. What changes?',
        respuesta:
          'SoftRent’s is connected to your calendar and your payments: it doesn’t just inform, it also books, reschedules and collects within the same conversation.',
      },
    ],
  },
  'payments-and-cash': {
    seoTitulo: 'Automatic payments, invoicing and cash closing',
    seoDescripcion:
      'Automatic payment reminders, close out the register with one message and every sale connected to your invoicing and accounting. No chasing anyone.',
    h1: 'Get paid on time and close the register without adding up receipts.',
    intro:
      'Overdue invoices you have to chase one by one, digital payments and transfers you have to reconcile against cash, and data someone copies by hand between systems. SoftRent takes care of all three.',
    preguntas: [
      {
        pregunta: 'How are customers reminded to pay?',
        respuesta:
          'Every day the system checks which invoices are overdue and sends reminders at the right moment, each one more formal, without you having to write them.',
      },
      {
        pregunta: 'Can the register be reconciled with card and transfer payments?',
        respuesta: 'Yes. With one message, the system closes the register, reconciles payments and sends you the day’s summary.',
      },
      {
        pregunta: 'Does it connect to my electronic invoicing?',
        respuesta:
          'Through its API, the system connects every sale to your invoicing, your accounting and your website, so nobody copies data by hand.',
      },
    ],
  },
  'inventory-and-pricing': {
    seoTitulo: 'AI inventory control and price updates',
    seoDescripcion:
      'Know which product is running out before it does, have the supplier order ready, and change prices at the register and online with a single instruction.',
    h1: 'Your inventory warns you before it runs out.',
    intro:
      'Your inventory is already in the system, but you find out when a customer asks for something you don’t have. And changing prices means going product by product. SoftRent warns you in time and updates prices for you.',
    preguntas: [
      {
        pregunta: 'Does the system place the supplier order?',
        respuesta: 'It prepares it based on what sells and what’s left. You review it and decide whether it goes out.',
      },
      {
        pregunta: 'Do prices also change on the website?',
        respuesta: 'Yes. You tell it what to change and the system updates every price at the register and on your website at the same time.',
      },
    ],
  },
  'day-to-day': {
    seoTitulo: 'Run your business from WhatsApp with AI',
    seoDescripcion:
      'Ask your business questions on WhatsApp and get answers with your own numbers: an organized inbox, reports you don’t build, days closed without calls.',
    h1: 'Your business, from the chat you already use.',
    intro:
      'To know how the business is doing today you have to sit at the computer, read every email and build reports. With SoftRent you ask on WhatsApp and it answers with your own numbers.',
    preguntas: [
      {
        pregunta: 'What can I ask the system?',
        respuesta:
          'Anything in your data: sales, appointments, customers, pending payments. It answers with your own numbers, without you building a report.',
      },
      {
        pregunta: 'What if I can’t open one day?',
        respuesta:
          'You tell it which day you’re closed and the system notifies each customer, reschedules their appointments and tells you how it went.',
      },
      {
        pregunta: 'Does the system answer emails for me?',
        respuesta:
          'It drafts the reply in your tone, with the email already tagged by type and priority. You decide whether it gets sent.',
      },
    ],
  },
  'new-customers': {
    seoTitulo: 'Reply to new leads in seconds and prospect with AI',
    seoDescripcion:
      'Every form or ad gets a WhatsApp reply in seconds. Prospecting with personalized emails, plus social media clips from a single video.',
    h1: 'New customers don’t wait: you reply in seconds.',
    intro:
      'A customer who fills out your form and hears back hours later has already gone cold. SoftRent writes to them in seconds, assigns the salesperson and, when you go looking for customers, prepares the emails and content for you.',
    preguntas: [
      {
        pregunta: 'How fast does it reply to a new form?',
        respuesta:
          'In seconds: every form gets a WhatsApp, is saved with its salesperson assigned by rotation, and your team gets a notice to call.',
      },
      {
        pregunta: 'Are the prospecting emails generic?',
        respuesta:
          'No. The system researches each company on its website and profile, writes an opening line about something real about that company and verifies every email before sending it.',
      },
    ],
  },
  'repeat-customers': {
    seoTitulo: 'Win back customers and send WhatsApp promotions',
    seoDescripcion:
      'Find the customers who stopped coming, re-engage people who asked but never bought, and send promotions to the right person without building lists.',
    h1: 'The customers who left, back again.',
    intro:
      'You know there are customers who stopped coming and contacts who asked and never bought, but you don’t have time to write to each one. SoftRent finds them and writes to them for you.',
    preguntas: [
      {
        pregunta: 'How does the system know which customers stopped coming?',
        respuesta:
          'It checks how often each customer buys or books and spots the ones who have gone longer than usual without coming back.',
      },
      {
        pregunta: 'What about people who don’t want more messages?',
        respuesta:
          'The system reads every reply and separates those who are interested, those with questions and those who don’t want more messages, who stop receiving them.',
      },
    ],
  },
}
