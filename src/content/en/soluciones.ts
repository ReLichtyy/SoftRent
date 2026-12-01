import { soluciones as solucionesEs, categorias as categoriasEs } from '../soluciones'
import type { Solucion, SolucionArea, SolucionCategoria, SolucionNicho, SolucionTipo } from '../types'

/*
 * English version of content/soluciones.ts. Ids, areas, categories, types,
 * niches, demos and channels come from the Spanish file; here goes only
 * the text. People, businesses and figures are illustrative.
 */

export const areas: Record<SolucionArea, string> = {
  clientes: 'With your customers',
  administracion: 'In your operations',
  ventas: 'To sell more',
}

const titulosCategoria: Record<SolucionCategoria, string> = {
  scheduling: 'Scheduling',
  'chat-and-web': 'Chat and web',
  'payments-and-cash': 'Payments and cash',
  'inventory-and-pricing': 'Inventory and pricing',
  'day-to-day': 'Day to day',
  'new-customers': 'New customers',
  'repeat-customers': 'Repeat customers',
}

export const categorias = categoriasEs.map((c) => ({ ...c, titulo: titulosCategoria[c.id] }))

export const nichos: Record<SolucionNicho, string> = {
  reservas: 'Bookings',
  pedidos: 'Orders',
  supermercados: 'Grocery stores',
  servicios: 'Services',
  chatbot: 'Chatbot',
}

export const tipos: Record<SolucionTipo, string> = {
  pregunta: 'You ask',
  instruccion: 'You tell it',
  automatico: 'It just happens',
}

type Textos = Pick<Solucion, 'aplica' | 'dolor' | 'ejemplo' | 'friccion' | 'conversacion' | 'accion' | 'respuesta' | 'beneficio' | 'titulo'> &
  Partial<Pick<Solucion, 'resguardo'>>

const textos: Record<string, Textos> = {
  'after-hours-messages': {
    aplica: 'For appointment-based businesses',
    dolor: 'Messages that arrive at night wait until the next day.',
    ejemplo:
      'It’s 10:48 p.m. and Lucía has already closed the vet clinic. A customer asks if there’s an opening tomorrow and, before she wakes up, the appointment is already on her calendar.',
    friccion: ['The customer writes', 'Nobody replies', 'Booked somewhere else'],
    conversacion: [
      {
        pregunta: 'Do you have an opening tomorrow morning?',
        contestacion: 'Yes: 9:00 or 10:30. Which one should I book for you?',
        pieza: {
          tipo: 'agenda',
          dia: 'Tomorrow',
          slots: [
            { hora: '9:00', estado: 'libre' },
            { hora: '10:30', estado: 'nuevo', etiqueta: 'Booked overnight' },
            { hora: '11:30', estado: 'ocupado' },
          ],
        },
      },
    ],
    accion: 'Appointment booked at 10:48 p.m.',
    respuesta: 'The AI replies at any hour, takes the customer’s details and books for you.',
    resguardo: 'It only offers the slots that are actually free on your calendar.',
    beneficio: 'Replies and books at any hour.',
    titulo: 'Tomorrow’s schedule',
  },
  'missed-calls': {
    aplica: 'For businesses that get phone calls',
    dolor: 'The phone rings while you’re with a client and that call is lost.',
    ejemplo:
      'Andrés is halfway through a haircut when the barbershop phone rings. An AI voice answers, finds the customer a time on Thursday and confirms it by text.',
    friccion: ['Drop what you’re doing', 'Find a slot', 'Write down the appointment'],
    conversacion: [
      {
        pregunta: 'Incoming call: “I’d like an appointment Thursday afternoon.”',
        contestacion: 'On Thursday I have 3:00 or 4:30. Which works for you? I’ll text you the confirmation.',
        pieza: {
          tipo: 'linea',
          filas: [
            { momento: '0:00', texto: 'Answered the call and greeted the caller' },
            { momento: '0:12', texto: 'Checked Thursday’s open slots' },
            { momento: '0:41', texto: 'Created the appointment at 4:30 p.m.' },
            { momento: '0:55', texto: 'Sent the confirmation by SMS' },
          ],
        },
      },
    ],
    accion: 'Appointment created and confirmed by text',
    respuesta:
      'A voice receptionist answers your calls, handles common questions, books on your calendar and passes you the call if it’s urgent.',
    resguardo:
      'It goes quiet as soon as the person speaks and transfers the call to you if it detects an emergency. Every call is recorded and transcribed for review.',
    beneficio: 'Answers the phone for you.',
    titulo: 'Call answered',
  },
  'unsent-reminders': {
    aplica: 'For businesses with bookings',
    dolor: 'The reminder goes out, but if the customer can’t make it, nobody reschedules.',
    ejemplo:
      'Karla gets the reminder for her tattoo session and replies that she can’t make it tomorrow. The AI offers Thursday and Wednesday’s slot opens up for someone else.',
    friccion: ['Reminder goes out', 'Customer can’t make it', 'The slot stays empty'],
    conversacion: [
      {
        pregunta: 'I can’t make it tomorrow, is there another day?',
        contestacion: 'Sure. Thursday at 4:00 p.m. is free. Should I move it?',
        pieza: {
          tipo: 'agenda',
          dia: 'This week',
          slots: [
            { hora: 'Wed 4:00', estado: 'movido', etiqueta: 'Freed for another customer' },
            { hora: 'Thu 4:00', estado: 'nuevo', etiqueta: 'New appointment' },
          ],
        },
      },
    ],
    accion: 'Appointment rescheduled and slot freed',
    respuesta: 'If the customer can’t make it, the AI offers another slot and frees the previous one.',
    beneficio: 'Reschedules from the reminder.',
    titulo: 'Appointment change',
  },
  'chat-orders': {
    aplica: 'For shops that sell by chat',
    dolor: 'Orders come in by chat and someone has to write them down, add them up and collect payment.',
    ejemplo:
      'Doña Marta texts the corner store as usual: two milks, a rice and “my usual coffee.” The AI knows which one it is, adds up the total and sends her the payment link.',
    friccion: ['Read the message', 'Write it down and add it up', 'Send the amount'],
    conversacion: [
      {
        pregunta: 'I want 2 milks, a rice and my usual coffee, for pickup at 5.',
        contestacion: 'Your order is set aside for 5:00 p.m. Total: ₡6,850. I’ll send you the payment link.',
        pieza: {
          tipo: 'ticket',
          filas: [
            { producto: 'Milk 1 L', cantidad: 2, monto: '₡2,210' },
            { producto: 'Rice 1 kg', cantidad: 1, monto: '₡1,450' },
            { producto: 'Coffee 500 g', cantidad: 1, monto: '₡3,190' },
          ],
          total: '₡6,850',
          nota: 'For pickup at 5:00 p.m.',
        },
      },
    ],
    accion: 'Order set aside and payment request sent',
    respuesta: 'The AI takes the order by chatting, remembers what the customer usually buys and collects payment.',
    beneficio: 'Turns messages into orders.',
    titulo: 'Order',
  },
  'limited-chatbot': {
    aplica: 'For businesses that already have a chatbot',
    dolor: 'Your chatbot answers the basics, but it can’t book or collect payment.',
    ejemplo:
      'A dental clinic patient wants to move their appointment to Friday and pay right away. Instead of a menu of options, they get the new appointment and the payment request in the same conversation.',
    friccion: ['Replies with a menu', 'Hands off to a person', 'The customer waits'],
    conversacion: [
      {
        pregunta: 'I want to move my appointment to Friday and pay now.',
        contestacion: 'Done: Friday at 3:00 p.m. I’ll send you the payment link.',
        pieza: {
          tipo: 'cobro',
          concepto: 'Friday appointment, 3:00 p.m.',
          monto: '₡10,000',
          detalle: 'Card payment link',
        },
      },
    ],
    accion: 'Appointment moved and payment request sent',
    respuesta: 'An AI that knows your real calendar: it books, reschedules and collects in the same conversation.',
    beneficio: 'A chat that books and collects.',
    titulo: 'Payment request sent',
  },
  'web-agent': {
    aplica: 'For businesses with a website',
    dolor: 'People ask the same things on your website and nobody replies until you see it.',
    ejemplo:
      'Someone visits Mauricio’s repair shop website on a Sunday and asks if they check motorcycle brakes. The chat replies with the shop’s list of services, asks for name and phone, and opens the calendar.',
    friccion: ['Read the question', 'Look up the answer', 'Ask for their details'],
    conversacion: [
      {
        pregunta: 'Do you check motorcycle brakes? How much is it?',
        contestacion:
          'Yes. A motorcycle brake check costs ₡15,000 and takes one hour. Would you like me to book you a slot this week?',
        pieza: {
          tipo: 'proceso',
          pasos: [
            'Found the answer in your list of services',
            'Replied with the price and duration',
            'Asked for name, email and phone',
            'Saved the contact and opened the calendar',
          ],
        },
      },
    ],
    accion: 'Contact saved and meeting booked',
    respuesta:
      'A chat on your website that only answers with your information, saves the details of whoever wants to buy and hands them to a person when needed.',
    resguardo: 'If the answer isn’t in your information, it doesn’t make it up: it offers to connect them with someone on your team.',
    beneficio: 'Your website answers with your information.',
    titulo: 'Your website chat',
  },
  'messy-inbox': {
    aplica: 'For businesses that live in their inbox',
    dolor: 'You open your email and have to read everything to know what’s urgent.',
    ejemplo:
      'Daniela opens her accounting firm’s inbox at 8:00 a.m. Invoices, inquiries and urgent items are already labeled, and each reply is waiting as a draft to review and send.',
    friccion: ['Read every email', 'Decide what’s urgent', 'Write every reply'],
    conversacion: [
      {
        pregunta: '23 emails come in overnight.',
        contestacion: 'I sorted your inbox: 1 urgent, 3 billing and 2 sales. I left 6 drafts ready for you to review.',
        pieza: {
          tipo: 'bandeja',
          filas: [
            { de: 'Distribuidora Rocha', asunto: 'Invoice due today', etiqueta: 'Urgent' },
            { de: 'Carolina Vargas', asunto: 'Any field time on Friday?', etiqueta: 'Sale' },
            { de: 'Hotel Las Brisas', asunto: 'Order #3189 incomplete', etiqueta: 'Support' },
          ],
          nota: '17 promotions and automatic notices, set aside',
        },
      },
    ],
    accion: '6 drafts ready to send',
    respuesta:
      'The system reads every email, labels it by type and priority, pulls out dates and order numbers, and drafts the reply in your tone.',
    resguardo:
      'It never sends an email on its own: everything stays as a draft until you approve it. Personal data is masked before processing.',
    beneficio: 'Your inbox, sorted and with drafts.',
    titulo: 'Inbox',
  },
  'late-payments': {
    aplica: 'For businesses that invoice on credit',
    dolor: 'There are overdue invoices and you have to remind each customer to pay.',
    ejemplo:
      'An invoice from Pablo’s hardware store was due yesterday. The customer gets a friendly reminder with the payment link; if they haven’t paid a week later, a formal one arrives. Pablo didn’t write any of them.',
    friccion: ['Check overdue invoices', 'Write to each customer', 'Check again whether they paid'],
    conversacion: [
      {
        pregunta: 'Invoice #2207 from Constructora Solano is past due and unpaid.',
        contestacion: 'I sent the first reminder with the payment link. Before each notice I check that they haven’t paid.',
        pieza: {
          tipo: 'linea',
          filas: [
            { momento: 'Day 1', texto: 'Friendly reminder with payment link' },
            { momento: 'Day 7', texto: 'Formal reminder: asks for the receipt' },
            { momento: 'Day 15', texto: 'Suspension notice and alert to your team', alerta: true },
          ],
        },
      },
    ],
    accion: 'Reminder sent, without writing anything',
    respuesta: 'Every day the system checks which invoices are overdue and sends reminders at the right moment, each one more formal.',
    resguardo:
      'It confirms payment right before each send, never writes twice about the same thing and respects customers you marked as exempt or in dispute.',
    beneficio: 'Get paid without chasing anyone.',
    titulo: 'Payment follow-up',
  },
  'disconnected-tools': {
    aplica: 'For businesses with appointments or sales',
    dolor: 'Your tools don’t talk to each other and someone copies data by hand.',
    ejemplo:
      'At the end of the day, Gabriela asks the system to invoice the bakery’s sales. The invoices go to the tax authority, the entry lands in accounting and the website hides what sold out.',
    friccion: ['Sell in the system', 'Copy to invoicing', 'Move to accounting'],
    conversacion: [
      {
        pregunta: 'Invoice today’s sales and send them to accounting.',
        contestacion: 'Done: 32 electronic invoices accepted, the day’s entry recorded and the website inventory up to date.',
        pieza: {
          tipo: 'conexiones',
          origen: { titulo: 'Today’s sales', detalle: '32 sales closed', total: '₡486,300' },
          nodos: [
            {
              nombre: 'Invoicing',
              icono: 'factura',
              estado: 'Accepted',
              filas: [
                { etiqueta: 'Invoices', valor: '32' },
                { etiqueta: 'Tax authority', valor: 'Up to date' },
              ],
            },
            {
              nombre: 'Accounting',
              icono: 'contabilidad',
              estado: 'Recorded',
              filas: [
                { etiqueta: 'Entry', valor: 'Today’s' },
                { etiqueta: 'Amount', valor: '₡486,300' },
              ],
            },
            {
              nombre: 'Website',
              icono: 'web',
              estado: 'Updated',
              filas: [
                { etiqueta: 'Inventory', valor: 'Up to date' },
                { etiqueta: 'Sold out', valor: 'Hidden' },
              ],
            },
          ],
        },
      },
    ],
    accion: 'Synced by API, nothing copied',
    respuesta: 'Through its API, the system connects every sale to your invoicing, your accounting and your website.',
    beneficio: 'One sale, three systems up to date.',
    titulo: 'Connected to what you already use',
  },
  'cash-closing': {
    aplica: 'For shops with a cash register',
    dolor: 'Closing the register means adding up receipts and matching every transfer against the cash.',
    ejemplo:
      'At 8:00 p.m., Doña Marta types “close the register” on her phone. Before she turns off the store lights, the day’s summary is already in her WhatsApp.',
    friccion: ['Count the cash', 'Check every transfer', 'Move it all to the spreadsheet'],
    conversacion: [
      {
        pregunta: 'Close today’s register and send me the summary.',
        contestacion: 'Register closed. Everything matches: cash, card and transfers line up with sales.',
        pieza: {
          tipo: 'proceso',
          pasos: [
            'Added up the day’s sales',
            'Matched each digital payment to its sale',
            'Split cash, card and transfers',
            'Sent you the summary on WhatsApp',
          ],
        },
      },
    ],
    accion: 'Register summary sent to your WhatsApp',
    respuesta: 'With one message, the system closes the register, reconciles payments and sends you the summary.',
    resguardo: 'If a payment doesn’t match any sale, it flags it instead of forcing the numbers to balance.',
    beneficio: 'Close the register with one message.',
    titulo: 'Register closing',
  },
  'late-inventory': {
    aplica: 'For shops with inventory',
    dolor: 'Your inventory is in the system, but you find out when it has already run out.',
    ejemplo:
      'On a Tuesday morning, the store manager asks what’s running low. Milk and rice are below minimum, and the supplier order is already put together.',
    friccion: ['Check stock', 'Look up the day’s sales', 'Put together the order'],
    conversacion: [
      {
        pregunta: 'What am I running out of?',
        contestacion: 'Milk: 8 units left. Rice 1 kg: 12 left. Both are below their minimum.',
        pieza: {
          tipo: 'existencias',
          filas: [
            { producto: 'Milk 1 L', unidades: 8, minimo: 24 },
            { producto: 'Rice 1 kg', unidades: 12, minimo: 20 },
            { producto: 'Coffee 500 g', unidades: 34, minimo: 15 },
            { producto: 'Sugar 2 kg', unidades: 41, minimo: 12 },
          ],
          nota: { titulo: 'Supplier order', texto: 'Milk 1 L × 48 · Rice 1 kg × 30' },
        },
      },
      {
        pregunta: 'Which products sold the most today?',
        contestacion: 'Milk 1 L (46), baguette (38) and coffee 500 g (21). Milk is running above a normal day.',
        pieza: {
          tipo: 'barras',
          destacado: 'Best seller',
          filas: [
            { etiqueta: 'Milk 1 L', valor: 100, cifra: '46', destacado: true },
            { etiqueta: 'Baguette', valor: 83, cifra: '38' },
            { etiqueta: 'Coffee 500 g', valor: 46, cifra: '21' },
            { etiqueta: 'Eggs × 15', valor: 39, cifra: '18' },
          ],
        },
      },
    ],
    accion: 'Supplier order ready to send',
    respuesta: 'It tells you how much of each product you have left and what sells most, and prepares the supplier order for you.',
    beneficio: 'Knows what’s running out before it does.',
    titulo: 'Inventory and today’s sales',
  },
  'reports-without-answers': {
    aplica: 'For any business with sales',
    dolor: 'The reports are there, but you have to draw the conclusion yourself.',
    ejemplo:
      'Andrés wants to know what makes him the most money at the barbershop. He asks just like that, in his own words, and the answer comes back with his own numbers.',
    friccion: ['Open reports', 'Cross-check dates', 'Do the math'],
    conversacion: [
      {
        pregunta: 'Which service brought in the most this month?',
        contestacion: 'Haircut + beard: almost a third of your revenue, and up for the third week in a row.',
        pieza: {
          tipo: 'barras',
          destacado: 'Top earner',
          filas: [
            { etiqueta: 'Haircut + beard', valor: 92, destacado: true },
            { etiqueta: 'Classic haircut', valor: 61 },
            { etiqueta: 'Hair color', valor: 38 },
            { etiqueta: 'Shave', valor: 22 },
          ],
        },
      },
    ],
    accion: 'Weekly breakdown ready to view',
    respuesta: 'You ask the system and it answers with your own numbers, no reports to build.',
    beneficio: 'Ask, and get answers with your numbers.',
    titulo: 'Monthly revenue by service',
  },
  'one-by-one-pricing': {
    aplica: 'For shops with a price list',
    dolor: 'Changing prices means going product by product and repeating it on the website.',
    ejemplo:
      'The dairy supplier raised prices. Doña Marta writes one line and all 14 products are updated at the register and on the website starting tomorrow.',
    friccion: ['Find each product', 'Work out the new price', 'Repeat it on the website'],
    conversacion: [
      {
        pregunta: 'Raise dairy by 5% starting tomorrow.',
        contestacion: 'Done: 14 products updated at the register and on the website starting tomorrow.',
        pieza: {
          tipo: 'cambios',
          filas: [
            { etiqueta: 'Milk 1 L', antes: '₡1,050', despues: '₡1,105' },
            { etiqueta: 'Fresh cheese 500 g', antes: '₡2,900', despues: '₡3,045' },
            { etiqueta: 'Natilla (sour cream) 250 g', antes: '₡980', despues: '₡1,030' },
          ],
          nota: 'And 11 more products',
        },
      },
    ],
    accion: 'New prices at the register and online',
    respuesta: 'You tell it what to change and the system updates every price, at the register and on your website.',
    beneficio: 'Change your prices with one line.',
    titulo: 'Price list',
  },
  'closing-a-day': {
    aplica: 'For businesses with a calendar',
    dolor: 'If you can’t open one day, you have to call each customer to move their appointment.',
    ejemplo:
      'Lucía has to travel on Friday. She writes one line and her 6 customers get two new options; before lunch, 4 have already chosen.',
    friccion: ['Check the day’s appointments', 'Call each customer', 'Find them another slot'],
    conversacion: [
      {
        pregunta: 'Close my calendar on Friday and move whoever had an appointment.',
        contestacion: 'Friday closed. I wrote to the 6 customers with two new options; 4 have already chosen.',
        pieza: {
          tipo: 'proceso',
          pasos: [
            'Blocked all of Friday',
            'Found the 6 appointments that day',
            'Offered each customer two open slots',
            'Rebooked the ones who already replied',
          ],
        },
      },
    ],
    accion: 'Friday’s calendar closed and appointments moved',
    respuesta: 'You tell it which day you’re closed and the system notifies, reschedules and tells you how it went.',
    beneficio: 'Close a day without making calls.',
    titulo: 'Calendar',
  },
  'tied-to-the-computer': {
    aplica: 'For owners who aren’t at the business',
    dolor: 'To check anything you have to sit down at the computer.',
    ejemplo:
      'Karla is in line at the bank and wants to know how the studio is doing. She asks on WhatsApp and in seconds knows how many appointments there are and which payments came in.',
    friccion: ['Get to the business', 'Log in', 'Find the right screen'],
    conversacion: [
      {
        pregunta: 'How’s the day going?',
        contestacion: 'Four appointments today and one to confirm. Two digital payments have already come in.',
        pieza: {
          tipo: 'resumen',
          filas: [
            { etiqueta: 'Appointments', valor: '4' },
            { etiqueta: 'To confirm', valor: '1' },
            { etiqueta: 'Payments received', valor: '2' },
          ],
        },
      },
    ],
    accion: 'Answered in your WhatsApp chat',
    respuesta: 'You check on your business from the WhatsApp chat you already use every day.',
    beneficio: 'Your business, from your WhatsApp.',
    titulo: 'Today at your business',
  },
  'slow-response': {
    aplica: 'For businesses that get forms or ads',
    dolor: 'Someone fills out your form and you reply hours later, once they’ve gone cold.',
    ejemplo:
      'Sofía fills out the clinic’s ad form at 7:12 p.m. At 7:12 p.m. she already has a WhatsApp with her name, and the salesperson on shift gets a notice with a button to call her.',
    friccion: ['Check the form', 'Pass the lead to sales', 'Write to the prospect'],
    conversacion: [
      {
        pregunta: 'New form: Sofía Mora, dental cleaning, 8888 1234.',
        contestacion: 'Hi Sofía, we saw your request about a dental cleaning. Do you have a moment for a quick call now?',
        pieza: {
          tipo: 'linea',
          filas: [
            { momento: '0 s', texto: 'The ad form arrived' },
            { momento: '8 s', texto: 'Saved the contact and assigned it to Valeria' },
            { momento: '15 s', texto: 'Sent the WhatsApp to Sofía' },
            { momento: '20 s', texto: 'Notified Valeria with a call button' },
          ],
        },
      },
    ],
    accion: 'Contacted in under a minute',
    respuesta:
      'Every form gets a WhatsApp in seconds, is saved with its salesperson assigned by rotation, and your team gets a notice to call.',
    resguardo:
      'It only uses WhatsApp-approved message templates so your account is never at risk. If the number has no WhatsApp, it sends an SMS.',
    beneficio: 'Replies in under a minute.',
    titulo: 'New lead',
  },
  'customers-who-dont-return': {
    aplica: 'For businesses with repeat customers',
    dolor: 'You know some customers stopped coming, but not which ones.',
    ejemplo:
      'Andrés notices the barbershop is quieter. He asks who hasn’t come back in two months and, with a “yes,” the system writes to all three on WhatsApp.',
    friccion: ['Export customers', 'Filter by last visit', 'Write one by one'],
    conversacion: [
      {
        pregunta: 'Who hasn’t come back in two months?',
        contestacion: 'Three regulars: Marco, Sofía and Elena. Should I message them on WhatsApp?',
        pieza: {
          tipo: 'clientes',
          filas: [
            { nombre: 'Marco', detalle: 'Last visit: 9 weeks ago' },
            { nombre: 'Sofía', detalle: 'Last visit: 10 weeks ago' },
            { nombre: 'Elena', detalle: 'Last visit: 12 weeks ago' },
          ],
          estado: 'Sent',
        },
      },
    ],
    accion: 'Message sent to all three',
    respuesta: 'The system finds the customers who don’t come back and writes to them for you.',
    beneficio: 'Wins back customers who don’t return.',
    titulo: 'Customers who haven’t returned',
  },
  'dormant-contacts': {
    aplica: 'For businesses with unconverted leads',
    dolor: 'You have hundreds of contacts who asked and never bought.',
    ejemplo:
      'In March, 300 people asked about Esteban’s gym and didn’t sign up. The system writes to them in small batches; Ana replies yes, and Esteban gets her conversation so he can call her.',
    friccion: ['Find old contacts', 'Write to each one', 'Read and sort the replies'],
    conversacion: [
      {
        pregunta: 'Hi Ana, are you still looking for a gym nearby or did you already sort it out?',
        contestacion: 'Ana: “Yes, still looking. Do you have early hours?” → I passed her to your team with the context.',
        pieza: {
          tipo: 'bandeja',
          filas: [
            { de: 'Ana', asunto: '“Yes, still looking. Do you have early hours?”', etiqueta: 'Interested' },
            { de: 'Jorge', asunto: '“How much is a month?”', etiqueta: 'Question' },
            { de: 'Luis', asunto: '“STOP”', etiqueta: 'Do not contact' },
          ],
          nota: '30 messages every 2 hours, from 10:00 a.m. to 6:00 p.m.',
        },
      },
    ],
    accion: 'Interested leads passed to your team',
    respuesta:
      'The system writes to your dormant contacts with a short question, reads every reply and separates the interested, the questions and those who don’t want more messages.',
    resguardo:
      'Anyone who replies STOP, UNSUBSCRIBE or CANCEL is removed from the list instantly. It only writes from 10:00 a.m. to 6:00 p.m., in each contact’s time zone.',
    beneficio: 'Re-engages people who asked but never bought.',
    titulo: 'Today’s replies',
  },
  'manual-promotions': {
    aplica: 'For businesses with regular customers',
    dolor: 'To send a promotion you have to build the contact list by hand.',
    ejemplo:
      'Doña Marta wants to move her coffee before the new stock arrives. She asks to send the 2-for-1 to people who buy it every week, and 41 customers get it with their name.',
    friccion: ['Export contacts', 'Choose who gets it', 'Send one by one'],
    conversacion: [
      {
        pregunta: 'Send the coffee 2-for-1 to people who buy coffee every week.',
        contestacion: 'Done: I found 41 customers who buy coffee every week and already sent them the promotion with their name.',
        pieza: {
          tipo: 'proceso',
          pasos: [
            'Found who buys coffee every week',
            'Wrote the message with each person’s name',
            'Sent it on WhatsApp',
            'Tells you who redeems it at the register',
          ],
        },
      },
    ],
    accion: 'Promotion sent to 41 customers',
    respuesta: 'You say who and what to offer; the system builds the list, writes the message and sends it.',
    beneficio: 'Promotions to the right person.',
    titulo: 'Promotion',
  },
  'no-time-for-content': {
    aplica: 'For businesses that record videos or go live',
    dolor: 'You record a long video and don’t have time to cut clips or write posts.',
    ejemplo:
      'Nutritionist Natalia uploads Tuesday’s one-hour live stream to her folder. By Wednesday morning she has 4 vertical clips with subtitles and a LinkedIn post waiting for her approval.',
    friccion: ['Watch the whole video', 'Cut and subtitle', 'Write every post'],
    conversacion: [
      {
        pregunta: '“Tuesday live.mp4” was uploaded to the long videos folder.',
        contestacion: 'I found the 4 best moments. The clips and captions are ready for you to review.',
        pieza: {
          tipo: 'proceso',
          pasos: [
            'Transcribed the video with timestamps',
            'Picked the 4 most engaging moments',
            'Cut vertical clips with subtitles',
            'Wrote a thread and a post for each clip',
          ],
        },
      },
    ],
    accion: '4 clips and their captions ready to review',
    respuesta:
      'You upload a long video and the system transcribes it, picks the best moments, turns them into vertical clips and writes the copy for your social media.',
    resguardo:
      'Nothing is published automatically: everything stays “ready for review.” It caps the spend for each video so there are no surprises.',
    beneficio: 'One video, a week of posts.',
    titulo: 'Content ready',
  },
  'cold-prospecting': {
    aplica: 'For businesses that sell to other companies',
    dolor: 'Writing to new companies takes hours, and nobody opens generic emails.',
    ejemplo:
      'Rodrigo sells office cleaning. He uploads a list of 200 companies and every email opens by mentioning something real, like the new office one of them announced last week.',
    friccion: ['Research each company', 'Write each email', 'Check the address exists'],
    conversacion: [
      {
        pregunta: 'Prepare the campaign for this list of 200 companies.',
        contestacion: 'Done: 164 verified emails, each with an opening line about the company. 36 discarded for invalid addresses.',
        pieza: {
          tipo: 'resumen',
          filas: [
            { etiqueta: 'Researched', valor: '200' },
            { etiqueta: 'Verified', valor: '164' },
            { etiqueta: 'Per day', valor: '40' },
          ],
        },
      },
    ],
    accion: 'Campaign loaded with 164 personalized emails',
    respuesta:
      'The system researches each company on its website and profile, writes an opening line about something that actually happened to them and verifies every email before sending it.',
    resguardo:
      'If it can’t find a verifiable fact, it uses a well-segmented template instead of making something up. It sends 30 to 50 emails per mailbox per day to protect your domain.',
    beneficio: 'Prospect without writing email after email.',
    titulo: 'Prospecting campaign',
  },
  'scattered-sales': {
    aplica: 'For sales teams',
    dolor: 'Email, WhatsApp, calls and the CRM each go their own way.',
    ejemplo:
      'A prospect opens an email from Fernanda’s agency, replies on WhatsApp and picks up the AI’s call. Once they pass the threshold, the demo is already on their salesperson’s calendar.',
    friccion: ['Check every channel', 'Update the CRM', 'Decide who to call'],
    conversacion: [
      {
        pregunta: 'Grupo Ortega opened the email, replied on WhatsApp and took the call.',
        contestacion:
          'Grupo Ortega went from 40 to 85 points. I created the opportunity, assigned the task to Diego and booked the demo for Thursday.',
        pieza: {
          tipo: 'linea',
          filas: [
            { momento: 'Mon', texto: 'Opened the email · 40 points' },
            { momento: 'Tue', texto: 'Replied on WhatsApp · 65 points' },
            { momento: 'Wed', texto: 'Took the call · 85 points' },
            { momento: 'Thu', texto: 'Demo booked with Diego' },
          ],
        },
      },
    ],
    accion: 'Opportunity created and demo booked',
    respuesta:
      'One system finds prospects, writes to them by email or WhatsApp, adds points with every reply and, when someone is ready, books the demo with your salesperson.',
    resguardo: 'Each contact exists only once, even if they reply on three different channels.',
    beneficio: 'Your whole sales process, connected.',
    titulo: 'Prospect score',
  },
}

export const soluciones: Solucion[] = solucionesEs.map((s) => ({ ...s, ...textos[s.id] }))

/** Solutions by area and, within each area, by category. */
export const solucionesPorArea = (['clientes', 'administracion', 'ventas'] satisfies SolucionArea[]).map((area) => {
  const grupos = categorias
    .filter((c) => c.area === area)
    .map((c) => ({ ...c, items: soluciones.filter((s) => s.categoria === c.id) }))
  return { area, titulo: areas[area], categorias: grupos, items: grupos.flatMap((g) => g.items) }
})

export const solucionesOrdenadas = solucionesPorArea.flatMap((a) => a.items)
export { numeroCategoria, numeroSolucion } from '../soluciones'
