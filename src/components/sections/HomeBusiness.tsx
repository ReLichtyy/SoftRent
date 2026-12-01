import type { CSSProperties, ReactNode } from 'react'
import { ArrowUpRight } from '@phosphor-icons/react'
import { Link } from '../../i18n/Link'
import garageBackdrop from '../../assets/backgrounds/siluetas-v2/08-audi-r8-perfil-izquierda.webp'
import setupBackdrop from '../../assets/backgrounds/siluetas-v2/06-porsche-gt3rs-trasera-izquierda.webp'
import bookingCapture from '../../assets/home/softrent-reservas-real.webp'
import { demoPorId } from '../../content/demos'
import type { SolucionNicho } from '../../content/types'
import { Container } from '../layout/Container'
import { LinkButton } from '../ui/LinkButton'
import {
  CierrePreview,
  ClientesPreview,
  ComprobantePreview,
  PedidoPreview,
  ReprogramarPreview,
  ReservaPreview,
} from './HomePreviews'
import '../../styles/home-business.css'
import { useT } from '../../i18n/useLocale'

const citasDemo = demoPorId('citas')
const bookingUrl = citasDemo?.estado === 'publicada' && citasDemo.demoUrl
  ? new URL('citas/reservar', citasDemo.demoUrl).href
  : null

type HomeFeature = {
  id: string
  preview: ReactNode
}

const customerFeatures: HomeFeature[] = [
  { id: 'after-hours-messages', preview: <ReservaPreview /> },
  { id: 'unsent-reminders', preview: <ReprogramarPreview /> },
  { id: 'customers-who-dont-return', preview: <ClientesPreview /> },
]

const operationFeatures: HomeFeature[] = [
  { id: 'chat-orders', preview: <PedidoPreview /> },
  { id: 'disconnected-tools', preview: <ComprobantePreview /> },
  { id: 'cash-closing', preview: <CierrePreview /> },
]

type Texto = { title: string; description: string }

const textos = {
  es: {
    industries: [
      { name: 'Barberías y salones', description: 'Reservas, recordatorios y clientes que vuelven.', niche: 'reservas' },
      { name: 'Veterinarias', description: 'Citas, cambios de horario y seguimiento.', niche: 'reservas' },
      { name: 'Comercios', description: 'Pedidos, comprobantes y cierre de caja.', niche: 'pedidos' },
      { name: 'Estudios de tatuajes', description: 'Agenda, reprogramaciones y depósitos.', niche: 'reservas' },
    ] as { name: string; description: string; niche: SolucionNicho }[],
    features: {
      'after-hours-messages': { title: 'Responde y agenda a cualquier hora.', description: 'Resuelve las preguntas sobre servicios y disponibilidad, toma los datos y registra la cita.' },
      'unsent-reminders': { title: 'Reprograma desde el recordatorio.', description: 'Si el cliente no puede asistir, ofrece otro espacio y libera el anterior en tu agenda.' },
      'customers-who-dont-return': { title: 'Retoma el contacto con tus clientes.', description: 'Encuentra a quienes llevan tiempo sin volver y escríbeles por WhatsApp desde sus datos de visitas.' },
      'chat-orders': { title: 'Convierte los mensajes en pedidos.', description: 'Registra los productos, calcula el total y envía la información de pago desde la conversación.' },
      'disconnected-tools': { title: 'Emite el comprobante sin digitarlo.', description: 'En cuanto se completa el servicio o la venta, el comprobante se genera y se envía por correo o WhatsApp.' },
      'cash-closing': { title: 'Cierra la caja con un mensaje.', description: 'Agrupa las ventas, cruza los pagos y recibe el resumen del día en tu WhatsApp.' },
    } as Record<string, Texto>,
    setupSteps: [
      { title: 'Entendemos cómo trabajas.', description: 'Revisamos tus servicios, tus herramientas y las tareas que quieres resolver.' },
      { title: 'Definimos el alcance.', description: 'Elegimos los módulos, las conexiones y los flujos que necesita tu negocio.' },
      { title: 'Configuramos y revisamos.', description: 'Probamos los recorridos con tu información antes de ponerlos en uso.' },
      { title: 'Te acompañamos.', description: 'Tu equipo aprende a usar el sistema y revisamos los ajustes de la operación.' },
    ] as Texto[],
    verSolucion: 'Ver solución',
    verFlujo: 'Ver este flujo',
    capturaAlt: 'Captura real del portal público de SoftRent Citas: selección de fecha y horario para una reserva.',
    citasTitulo: <>Citas y recordatorios,<br />desde el chat.</>,
    citasTexto: 'Tu cliente elige una hora. El asistente confirma, recuerda la cita y ayuda a reprogramar si hace falta.',
    abrirReal: 'Abrir el sistema real de reservas en una pestaña nueva',
    abrirDemo: 'Abrir demo en vivo',
    nuevaPestana: ' (nueva pestaña)',
    explorar: 'Explorar demos',
    diaADia: <>Hecho para<br />tu día a día.</>,
    porIndustria: 'Soluciones por industria',
    atiende: <>Atiende, confirma<br />y da seguimiento.</>,
    cobros: <>Cobros y comprobantes,<br />sin perseguirlos.</>,
    todas: 'Ver todas las soluciones',
    contigo: <>Lo construimos<br />contigo.</>,
    empecemos: <>Empecemos<br />por tu negocio.</>,
    comenzar: 'Comenzar',
  },
  en: {
    industries: [
      { name: 'Barbershops and salons', description: 'Bookings, reminders and customers who come back.', niche: 'reservas' },
      { name: 'Vet clinics', description: 'Appointments, schedule changes and follow-up.', niche: 'reservas' },
      { name: 'Retail shops', description: 'Orders, receipts and closing the register.', niche: 'pedidos' },
      { name: 'Tattoo studios', description: 'Scheduling, rescheduling and deposits.', niche: 'reservas' },
    ] as { name: string; description: string; niche: SolucionNicho }[],
    features: {
      'after-hours-messages': { title: 'Replies and books at any hour.', description: 'Answers questions about services and availability, takes the details and records the appointment.' },
      'unsent-reminders': { title: 'Reschedules from the reminder.', description: 'If the customer can’t make it, it offers another slot and frees the previous one on your calendar.' },
      'customers-who-dont-return': { title: 'Reconnect with your customers.', description: 'Finds the people who haven’t been back in a while and messages them on WhatsApp based on their visit history.' },
      'chat-orders': { title: 'Turns messages into orders.', description: 'Records the products, calculates the total and sends the payment details from the conversation.' },
      'disconnected-tools': { title: 'Issues the receipt without typing it.', description: 'As soon as the service or sale is complete, the receipt is generated and sent by email or WhatsApp.' },
      'cash-closing': { title: 'Close the register with one message.', description: 'Groups the sales, matches the payments and sends the day’s summary to your WhatsApp.' },
    } as Record<string, Texto>,
    setupSteps: [
      { title: 'We learn how you work.', description: 'We review your services, your tools and the tasks you want to solve.' },
      { title: 'We define the scope.', description: 'We choose the modules, connections and flows your business needs.' },
      { title: 'We configure and review.', description: 'We test every flow with your information before it goes live.' },
      { title: 'We stay with you.', description: 'Your team learns to use the system and we review adjustments to the operation.' },
    ] as Texto[],
    verSolucion: 'See solution',
    verFlujo: 'See this flow',
    capturaAlt: 'Real screenshot of the SoftRent Appointments public portal: choosing a date and time for a booking.',
    citasTitulo: <>Appointments and reminders,<br />from the chat.</>,
    citasTexto: 'Your customer picks a time. The assistant confirms, reminds them of the appointment and helps reschedule if needed.',
    abrirReal: 'Open the real booking system in a new tab',
    abrirDemo: 'Open live demo',
    nuevaPestana: ' (new tab)',
    explorar: 'Explore demos',
    diaADia: <>Built for<br />your day to day.</>,
    porIndustria: 'Solutions by industry',
    atiende: <>Serve, confirm<br />and follow up.</>,
    cobros: <>Payments and receipts,<br />without chasing them.</>,
    todas: 'See all solutions',
    contigo: <>We build it<br />with you.</>,
    empecemos: <>Let’s start<br />with your business.</>,
    comenzar: 'Get started',
  },
}

/* Categoría de cada solución de la home, para enlazar directo a su
 * página sin cargar todo content/soluciones en el bundle inicial. El
 * prerender falla si un enlace apunta a una página que no existe. */
const categoriaDe: Record<string, string> = {
  'after-hours-messages': 'scheduling',
  'unsent-reminders': 'scheduling',
  'customers-who-dont-return': 'repeat-customers',
  'chat-orders': 'chat-and-web',
  'disconnected-tools': 'payments-and-cash',
  'cash-closing': 'payments-and-cash',
}

function FeatureRow({ feature }: { feature: HomeFeature }) {
  const t = useT(textos)
  const texto = t.features[feature.id]
  return (
    <div className="hb-task-row" data-solution={feature.id}>
      <div className="hb-function-copy">
        <h3>{texto.title}</h3>
        <p>{texto.description}</p>
        <Link className="hb-text-link" to={`/solutions/${categoriaDe[feature.id]}#${feature.id}`} aria-label={`${t.verSolucion}: ${texto.title}`}>
          {t.verFlujo} <ArrowUpRight size={15} aria-hidden="true" />
        </Link>
      </div>
      <div className="hb-sample hb-function-preview">{feature.preview}</div>
    </div>
  )
}

function BookingPreview() {
  const t = useT(textos)
  const capture = (
    <img
      src={bookingCapture}
      alt={t.capturaAlt}
      width={1100}
      height={800}
      loading="lazy"
      decoding="async"
    />
  )

  return (
    <div className="hb-business-feature">
      <div className="hb-business-feature-head">
        <div>
          <h3>{t.citasTitulo}</h3>
          <p>{t.citasTexto}</p>
        </div>
      </div>
      {bookingUrl ? (
        <a className="hb-live-capture" href={bookingUrl} target="_blank" rel="noopener noreferrer" aria-label={t.abrirReal}>
          {capture}
        </a>
      ) : <div className="hb-live-capture">{capture}</div>}
      <div className="hb-business-feature-bottom">
        {bookingUrl ? (
          <a className="hb-text-link" href={bookingUrl} target="_blank" rel="noopener noreferrer">
            {t.abrirDemo}<span className="sr-only">{t.nuevaPestana}</span>
            <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        ) : (
          <Link className="hb-text-link" to="/demos">{t.explorar} <ArrowUpRight size={15} aria-hidden="true" /></Link>
        )}
      </div>
    </div>
  )
}

/** Base 04: contenido estático después del carrusel del hero. */
export default function HomeBusiness() {
  const t = useT(textos)
  return (
    <div className="home-business">
      <section
        className="hb-section hb-photo hb-ambient-garage"
        aria-labelledby="home-business-title"
        style={{ '--hb-photo': `url(${garageBackdrop})` } as CSSProperties}
      >
        <div className="hb-car-atmosphere" aria-hidden="true" />
        <Container className="hb-wrap">
          <div className="hb-business-layout">
            <div className="hb-business-side">
              <div className="hb-section-intro">
                <h2 id="home-business-title">{t.diaADia}</h2>
              </div>
              <nav className="hb-industry-links" aria-label={t.porIndustria}>
                {t.industries.map((industry) => (
                  <Link className="hb-text-link hb-industry-link" key={industry.name} to={`/solutions?nicho=${industry.niche}`}>
                    <span><b>{industry.name}</b><small>{industry.description}</small></span>
                    <ArrowUpRight size={15} aria-hidden="true" />
                  </Link>
                ))}
              </nav>
            </div>
            <BookingPreview />
          </div>
        </Container>
      </section>

      <section className="hb-section hb-soft hb-ambient-customers" aria-labelledby="home-customers-title">
        <Container className="hb-wrap">
          <div className="hb-stack-heading">
            <h2 id="home-customers-title">{t.atiende}</h2>
          </div>
          {customerFeatures.map((feature) => <FeatureRow key={feature.id} feature={feature} />)}
        </Container>
      </section>

      <section className="hb-section hb-ambient-operations" aria-labelledby="home-operations-title">
        <Container className="hb-wrap">
          <div className="hb-stack-heading">
            <h2 id="home-operations-title">{t.cobros}</h2>
          </div>
          {operationFeatures.map((feature) => <FeatureRow key={feature.id} feature={feature} />)}
          <div className="hb-functions-all">
            <Link className="hb-text-link" to="/solutions">{t.todas} <ArrowUpRight size={15} aria-hidden="true" /></Link>
          </div>
        </Container>
      </section>

      <section
        id="como-funciona"
        className="hb-section hb-photo hb-photo-fill"
        aria-labelledby="home-setup-title"
        style={{ '--hb-photo': `url(${setupBackdrop})`, '--hb-photo-next': '#0f0e0d' } as CSSProperties}
      >
        <Container className="hb-wrap hb-setup">
          <div>
            <h2 id="home-setup-title">{t.contigo}</h2>
          </div>
          <ol>
            {t.setupSteps.map((step) => <li key={step.title}><div><h3>{step.title}</h3><p>{step.description}</p></div></li>)}
          </ol>
        </Container>
      </section>

      <section className="hb-closing" aria-labelledby="home-closing-title">
        <Container className="hb-wrap">
          <div>
            <h2 id="home-closing-title">{t.empecemos}</h2>
          </div>
          <div className="hb-actions">
            <LinkButton to="/get-started" className="hb-button hb-primary">{t.comenzar} <ArrowUpRight size={16} aria-hidden="true" /></LinkButton>
            <LinkButton to="/demos" variant="secondary" className="hb-button">{t.explorar}</LinkButton>
          </div>
        </Container>
      </section>
    </div>
  )
}
