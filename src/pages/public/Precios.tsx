import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react'
import { Link } from '../../i18n/Link'
import symbol from '../../assets/brand/softrent-symbol.webp'
import scene from '../../assets/precios/hero-ferrari-dark.webp'
import sceneSm from '../../assets/precios/hero-ferrari-dark-800.webp'
import { Spinner } from '../../components/ui/Spinner'
import { contacto } from '../../content/contacto'
import * as faqEs from '../../content/faq'
import * as faqEn from '../../content/en/faq'
import * as planesEs from '../../content/planes'
import * as planesEn from '../../content/en/planes'
import type { Plan } from '../../content/types'
import type { Locale } from '../../i18n/locale'
import { useLocale, useT } from '../../i18n/useLocale'
import { CHECKOUT_CLIENT_MESSAGES, CheckoutError, startCheckout } from '../../lib/checkout'
import { CHECKOUT_CANCELLED_PARAM, CHECKOUT_CANCELLED_VALUE } from '../../lib/checkout-routes'
import { isPaidPlanId, type PaidPlanId } from '../../lib/paid-plans'
import { PreguntasLista } from '../shared'
import { planPrice, pricingMoney } from '../../lib/pricing'
import { usePricingCurrency } from './usePricingCurrency'
import './precios.css'

type Servicio = {
  id: string
  category: string
  cardTitle: ReactNode
  title: ReactNode
  foot: string
  description: string
  features: string[]
  label: string
}

const textos = {
  es: {
    services: [
      { id: 'web', category: 'Presencia', cardTitle: <>Web<br />+ Chatbot.</>, title: <>Página Web<br />+ Chatbot</>, foot: 'Su negocio. Siempre disponible.', description: 'Su presencia en línea y un asistente para atender a sus clientes, en un mismo servicio.', features: ['Página para su negocio', 'Respuestas a preguntas frecuentes', 'Registro de datos de sus clientes'], label: 'Presencia y atención' },
      { id: 'booking', category: 'Agenda', cardTitle: 'Reservas.', title: 'Reservas', foot: 'Cada cita, en su lugar.', description: 'Cada cita en su lugar. Sus clientes eligen un horario y usted mantiene su agenda organizada.', features: ['Reservas según disponibilidad', 'Agenda centralizada', 'Confirmaciones y recordatorios'], label: 'Agenda y organización' },
      { id: 'payments', category: 'Pagos', cardTitle: 'Cobros.', title: 'Cobros', foot: 'El siguiente paso, resuelto.', description: 'Dé seguimiento a sus pagos y pendientes desde un solo lugar, con menos tareas manuales.', features: ['Enlaces y gestión de cobros', 'Recordatorios de pago', 'Seguimiento de comprobantes'], label: 'Pagos y seguimiento' },
      { id: 'invoicing', category: 'Control', cardTitle: 'Facturación.', title: 'Facturación', foot: 'Todo en orden.', description: 'Conecte sus ventas y servicios con la emisión de facturas electrónicas para su negocio.', features: ['Facturación electrónica', 'Facturas de sus ventas y visitas', 'Integración con su operación'], label: 'Facturas y control' },
    ] as Servicio[],
    graphite: { category: 'Servicios', title: <>A su<br />elección.</>, foot: 'Un servicio. Usted elige.' },
    catalogTitle: <>Elija sus servicios.<br /><span>Combine lo que necesita.</span></>,
    catalogText: 'Cada tarjeta representa un servicio. Elija uno, combine dos o reúna tres según su plan. Página Web + Chatbot cuenta como un solo servicio.',
    catalogBack: 'Volver a elegir mi plan',
    heroTitle: <>Un plan para cada<br /><span>etapa de su negocio.</span></>,
    heroText: 'Empiece con lo que necesita hoy. Combine sus servicios en un solo sistema y sume más cuando su negocio lo necesite.',
    plansTitle: 'Elija su punto de partida',
    plansText: 'Sus servicios, a su ritmo. Precios transparentes en CRC o USD.',
    periodo: 'Periodo de pago',
    mensual: 'Mensual',
    anual: 'Anual',
    gratis: '2 meses gratis',
    masElegido: 'Más elegido',
    aCotizar: 'A cotizar',
    porMes: '/mes',
    facturadosAlAnio: 'facturados al año',
    facturacionMensual: 'Facturación mensual en',
    consultando: 'Consultando conversión a colones…',
    sinConversion: 'Conversión no disponible; precio en USD.',
    eligeUno: 'Elija el servicio que necesita',
    combina: (n: number) => `Combine ${n} servicios a su elección`,
    aSuEleccion: (n: number) => `${n} ${n === 1 ? 'servicio' : 'servicios'} a su elección`,
    servicioN: (n: number) => `Servicio ${n} a su elección`,
    verServicios: 'Ver servicios disponibles',
    incluye: 'Lo que incluye su plan',
    aceptaPoliticas: 'Al contratar acepta los',
    contratar: (n: number) => `Contratar ${n} ${n === 1 ? 'servicio' : 'servicios'}`,
    abriendoPago: 'Abriendo el pago…',
    seCobra: (monto: string, annual: boolean) => `Se cobra ${monto} ${annual ? 'al año' : 'al mes'} con tarjeta.`,
    pagoSeguro: 'Se cobra en dólares (US$) con tarjeta. Pago seguro con Stripe.',
    pagoCancelado: 'Pago cancelado: no se hizo ningún cobro. Puede elegir un plan cuando quiera.',
    y: 'y la',
    condiciones: 'Condiciones de facturación y pagos',
    impuestos: 'Impuestos e implementación',
    entregaPagos: 'Entrega y métodos de pago',
    cancelacion: 'Cancelación y reembolsos',
    cobroRecurrente: 'La suscripción inicia al pagar en línea y se renueva cada mes o cada año hasta que la cancele.',
    metodos: 'Métodos de pago aceptados',
    cifrado: 'Cifrado HTTPS / PCI-DSS',
    politicas: 'Políticas de facturación',
    terminos: 'Términos del servicio',
    reembolsos: 'Política de reembolsos',
    privacidad: 'Política de privacidad',
    soporte: 'Soporte de facturación',
    verTerminos: 'Ver términos de facturación',
    verEntrega: 'Ver plazos y condiciones',
    verReembolsos: 'Ver política de reembolsos',
    estado: (annual: boolean, currency: string, mixto: boolean) =>
      `Pago ${annual ? 'anual' : 'mensual'}. ${mixto ? 'Primer plan en dólares; otros planes en colones.' : `Precios en ${currency === 'CRC' ? 'colones' : 'dólares'}.`}`,
    customType: 'A la medida · Desde ₡250.000 CRC/mes',
    customTitle: <>Su negocio no cabe<br />en un plan. <em>Lo entendemos.</em></>,
    customText: 'Una solución empresarial diseñada alrededor de sus procesos, su equipo y sus objetivos, con alcance, cronograma e inversión definidos por escrito antes de iniciar.',
    customCta: 'Diseñemos su solución',
    premiumSignature: 'A la medida',
    premiumSub: 'Diseñado para su negocio',
    customDetailsTitle: 'Una propuesta personalizada.',
    customDetails: ['Todos sus servicios en un solo sistema', 'Integraciones especiales', 'Varios departamentos o sucursales', 'Acompañamiento dedicado'],
    customFoot: 'Conversaciones · Agenda · Cobros · Facturación',
  },
  en: {
    services: [
      { id: 'web', category: 'Presence', cardTitle: <>Web<br />+ Chatbot.</>, title: <>Website<br />+ Chatbot</>, foot: 'Your business. Always available.', description: 'Your online presence and an assistant to serve your customers, in a single service.', features: ['A website for your business', 'Answers to frequent questions', 'Customer details captured'], label: 'Presence and service' },
      { id: 'booking', category: 'Scheduling', cardTitle: 'Bookings.', title: 'Bookings', foot: 'Every appointment, in its place.', description: 'Every appointment in its place. Your customers pick a time and you keep your calendar organized.', features: ['Bookings based on availability', 'Centralized calendar', 'Confirmations and reminders'], label: 'Scheduling and organization' },
      { id: 'payments', category: 'Payments', cardTitle: 'Payments.', title: 'Payments', foot: 'The next step, handled.', description: 'Track your payments and outstanding balances from one place, with less manual work.', features: ['Payment links and collection', 'Payment reminders', 'Receipt tracking'], label: 'Payments and follow-up' },
      { id: 'invoicing', category: 'Control', cardTitle: 'Invoicing.', title: 'Invoicing', foot: 'Everything in order.', description: 'Connect your sales and services to electronic invoicing for your business.', features: ['Electronic invoicing', 'Invoices for your sales and visits', 'Integrated with your operations'], label: 'Invoices and control' },
    ] as Servicio[],
    graphite: { category: 'Services', title: <>Your<br />choice.</>, foot: 'One service. You choose.' },
    catalogTitle: <>Choose your services.<br /><span>Combine what you need.</span></>,
    catalogText: 'Each card is one service. Pick one, combine two or bring three together depending on your plan. Website + Chatbot counts as a single service.',
    catalogBack: 'Back to choosing my plan',
    heroTitle: <>A plan for every<br /><span>stage of your business.</span></>,
    heroText: 'Start with what you need today. Combine your services in a single system and add more when your business needs it.',
    plansTitle: 'Choose your starting point',
    plansText: 'Your services, at your pace. Transparent pricing in CRC or USD.',
    periodo: 'Billing period',
    mensual: 'Monthly',
    anual: 'Annual',
    gratis: '2 months free',
    masElegido: 'Most popular',
    aCotizar: 'Quote',
    porMes: '/mo',
    facturadosAlAnio: 'billed annually',
    facturacionMensual: 'Billed monthly in',
    consultando: 'Fetching the colón exchange rate…',
    sinConversion: 'Conversion unavailable; price shown in USD.',
    eligeUno: 'Choose the service you need',
    combina: (n: number) => `Combine any ${n} services`,
    aSuEleccion: (n: number) => `${n} ${n === 1 ? 'service' : 'services'} of your choice`,
    servicioN: (n: number) => `Service ${n} of your choice`,
    verServicios: 'See available services',
    incluye: 'What your plan includes',
    aceptaPoliticas: 'By subscribing you accept the',
    contratar: (n: number) => `Subscribe to ${n} ${n === 1 ? 'service' : 'services'}`,
    abriendoPago: 'Opening checkout…',
    seCobra: (monto: string, annual: boolean) => `Charged ${monto} ${annual ? 'per year' : 'per month'} by card.`,
    pagoSeguro: 'Charged in US dollars (US$) by card. Secure payment with Stripe.',
    pagoCancelado: 'Payment cancelled: you were not charged. You can choose a plan whenever you like.',
    y: 'and the',
    condiciones: 'Billing and payment terms',
    impuestos: 'Taxes and implementation',
    entregaPagos: 'Delivery and payment methods',
    cancelacion: 'Cancellation and refunds',
    cobroRecurrente: 'Your subscription starts when you pay online and renews every month or year until you cancel it.',
    metodos: 'Accepted payment methods',
    cifrado: 'HTTPS encryption / PCI-DSS',
    politicas: 'Billing policies',
    terminos: 'Terms of service',
    reembolsos: 'Refund policy',
    privacidad: 'Privacy policy',
    soporte: 'Billing support',
    verTerminos: 'Read billing terms',
    verEntrega: 'Read delivery terms',
    verReembolsos: 'Read refund policy',
    estado: (annual: boolean, currency: string, mixto: boolean) =>
      `${annual ? 'Annual' : 'Monthly'} billing. ${mixto ? 'First plan in US dollars; other plans in colones.' : `Prices in ${currency === 'CRC' ? 'colones' : 'US dollars'}.`}`,
    customType: 'Custom · Tailored proposal',
    customTitle: <>Your business doesn’t fit<br />in a plan. <em>We get it.</em></>,
    customText: 'An enterprise solution designed around your processes, your team and your goals, with scope, timeline and investment defined in writing before we start.',
    customCta: 'Let’s design your solution',
    premiumSignature: 'Custom',
    premiumSub: 'Designed for your business',
    customDetailsTitle: 'A personalized proposal.',
    customDetails: ['All your services in one system', 'Special integrations', 'Multiple departments or branches', 'Dedicated support'],
    customFoot: 'Conversations · Scheduling · Payments · Invoicing',
  },
}

function GraphiteCard({ category, title, foot }: { category?: string; title?: ReactNode; foot?: string }) {
  const g = useT(textos).graphite
  return <span className="graphite-face" aria-hidden="true">
    <span className="graphite-top"><span>SoftRent</span><span>{category ?? g.category}</span></span>
    <img className="graphite-mark" src={symbol} width="116" height="116" alt="" />
    <span className="graphite-title">{title ?? g.title}</span>
    <span className="graphite-foot">{foot ?? g.foot}</span>
  </span>
}

/** Enlaces a las políticas junto a cada precio: lo que el cliente acepta
 * al contratar (Stripe pide que estén visibles donde se ve el precio). */
function PoliticasPlan() {
  const t = useT(textos)
  return <p className="plan-policies">
    {t.aceptaPoliticas} <Link to="/terms">{t.terminos}</Link>, <Link to="/refunds">{t.reembolsos}</Link> {t.y} <Link to="/privacy">{t.privacidad}</Link>.
  </p>
}

function ServiceCatalog() {
  const t = useT(textos)
  const grid = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const motion = matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)')
    const cleanups = Array.from(grid.current?.querySelectorAll<HTMLElement>('.catalog-visual') ?? []).map(visual => {
      const face = visual.querySelector<HTMLElement>('.graphite-face')!
      let frame = 0
      function reset() {
        cancelAnimationFrame(frame)
        face.style.removeProperty('--rx')
        face.style.removeProperty('--ry')
      }
      function move(event: PointerEvent) {
        if (!motion.matches || event.pointerType === 'touch') return
        const bounds = visual.getBoundingClientRect()
        const x = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width))
        const y = Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height))
        cancelAnimationFrame(frame)
        frame = requestAnimationFrame(() => {
          face.style.setProperty('--rx', `${(0.5 - y) * 12}deg`)
          face.style.setProperty('--ry', `${(x - 0.5) * 16}deg`)
        })
      }
      visual.addEventListener('pointermove', move)
      visual.addEventListener('pointerleave', reset)
      visual.addEventListener('pointercancel', reset)
      motion.addEventListener('change', reset)
      return () => {
        reset()
        visual.removeEventListener('pointermove', move)
        visual.removeEventListener('pointerleave', reset)
        visual.removeEventListener('pointercancel', reset)
        motion.removeEventListener('change', reset)
      }
    })
    return () => cleanups.forEach(cleanup => cleanup())
  }, [])
  return <section className="service-catalog" id="servicios" aria-labelledby="services-title">
    <div className="catalog-heading">
      <h2 id="services-title">{t.catalogTitle}</h2>
      <p>{t.catalogText}</p>
    </div>
    <div className="catalog-grid" ref={grid}>
      {t.services.map(service => <article className={`catalog-card catalog-${service.id}`} key={service.id} aria-labelledby={`service-${service.id}-title`}>
        <div className="catalog-visual"><GraphiteCard category={service.category} title={service.cardTitle} foot={service.foot} /></div>
        <h3 id={`service-${service.id}-title`}>{service.title}</h3>
        <p>{service.description}</p>
        <ul>{service.features.map(feature => <li key={feature}>{feature}</li>)}</ul>
        <span className="catalog-card-bottom">{service.label}</span>
      </article>)}
    </div>
    <a className="catalog-back" href="#planes">{t.catalogBack} <span aria-hidden="true">↑</span></a>
  </section>
}

/** Notas de facturación en una sola línea; cada una abre su detalle bajo demanda. */
function BillingTerms() {
  const t = useT(textos)
  const { reglas } = useT({ es: planesEs, en: planesEn })
  const [open, setOpen] = useState<number | null>(null)
  const items = [
    { title: t.impuestos, body: `${reglas.iva} ${reglas.implementacionUnica}`, cta: t.verTerminos, to: '/terms#precios-y-pagos' },
    { title: t.entregaPagos, body: `${reglas.entrega} ${reglas.pagos}`, cta: t.verEntrega, to: '/terms#entrega' },
    { title: t.cancelacion, body: `${reglas.cancelacion} ${t.cobroRecurrente}`, cta: t.verReembolsos, to: '/refunds' },
  ]
  return <div className="billing-terms" aria-label={t.condiciones}>
    <div className="billing-terms-bar">
      <div className="billing-terms-tabs">
        {items.map((item, i) => <button type="button" className="billing-toggle" key={item.to} id={`billing-toggle-${i}`} aria-expanded={open === i} aria-controls="billing-detail" onClick={() => setOpen(open === i ? null : i)}>
          {item.title}
          <svg viewBox="0 0 10 10" aria-hidden="true"><path d="M5 1v8M1 5h8" /></svg>
        </button>)}
      </div>
      <nav aria-label={t.politicas} className="policy-links-bar">
        <Link to="/terms">{t.terminos}</Link>
        <Link to="/refunds">{t.reembolsos}</Link>
        <Link to="/privacy">{t.privacidad}</Link>
        <Link to="/contact">{t.soporte}</Link>
      </nav>
    </div>
    <div className="billing-detail" id="billing-detail" role="region" aria-live="polite" data-open={open !== null} aria-labelledby={open !== null ? `billing-toggle-${open}` : undefined}>
      <div>{open !== null && <p>{items[open].body}<Link to={items[open].to}>{items[open].cta} ↗</Link></p>}</div>
    </div>
    <p className="payment-methods-line" aria-label={t.metodos}>{contacto.metodosPago.join(' · ')} · {t.cifrado}</p>
  </div>
}
/* Planes que se pagan en línea con Stripe (los de 1, 2 y 3 servicios). */
type PaidPlan = Plan & { id: PaidPlanId; servicios: number }
const isPaidPlan = (plan: Plan): plan is PaidPlan => isPaidPlanId(plan.id) && plan.servicios !== undefined

const sinSuscripcion = () => () => {}

/**
 * Aviso al volver de Stripe con «Volver» (cancel_url de src/server/checkout.ts,
 * `?checkout=cancelled#planes`). El prerender no conoce la query: el texto
 * entra después de hidratar en una región live ya montada (vacía), así el
 * lector de pantalla lo anuncia. Luego se quita la query de la URL
 * (conservando #planes) para que recargar o compartir el enlace no repita el
 * aviso; el aviso sigue visible porque la query se leyó al montar.
 */
function useCancelledNotice(): boolean {
  const hydrated = useSyncExternalStore(sinSuscripcion, () => true, () => false)
  const [search] = useState(() => (typeof window === 'undefined' ? '' : window.location.search))
  const cancelled = hydrated && new URLSearchParams(search).get(CHECKOUT_CANCELLED_PARAM) === CHECKOUT_CANCELLED_VALUE
  useEffect(() => {
    if (!cancelled) return
    const url = new URL(window.location.href)
    url.searchParams.delete(CHECKOUT_CANCELLED_PARAM)
    // history.state es del router (react-router): se conserva tal cual.
    window.history.replaceState(window.history.state, '', `${url.pathname}${url.search}${url.hash}`)
  }, [cancelled])
  return cancelled
}

/** Pago con Stripe Checkout: un plan a la vez, error por plan, sin doble clic. */
function useCheckout(locale: Locale) {
  const [pending, setPending] = useState<PaidPlanId | null>(null)
  const [error, setError] = useState<{ plan: PaidPlanId; message: string } | null>(null)
  const busy = useRef(false)

  // Al volver de Stripe con el botón Atrás el navegador puede restaurar la
  // página tal como quedó (bfcache), con el botón aún cargando.
  useEffect(() => {
    function restore(event: PageTransitionEvent) {
      if (!event.persisted) return
      busy.current = false
      setPending(null)
    }
    window.addEventListener('pageshow', restore)
    return () => window.removeEventListener('pageshow', restore)
  }, [])

  async function checkout(plan: PaidPlanId, annual: boolean) {
    if (busy.current) return
    busy.current = true
    setPending(plan)
    setError(null)
    try {
      const url = await startCheckout({ plan, ciclo: annual ? 'anual' : 'mensual', locale })
      window.location.assign(url)
    } catch (caught) {
      console.error('[checkout]', caught)
      const message = caught instanceof CheckoutError ? caught.message : CHECKOUT_CLIENT_MESSAGES[locale].unexpected
      busy.current = false
      setPending(null)
      setError({ plan, message })
    }
  }

  return { pending, error, checkout }
}

export function Precios() {
  const locale = useLocale()
  const t = useT(textos)
  const { planes } = useT({ es: planesEs, en: planesEn })
  const { faq } = useT({ es: faqEs, en: faqEn })
  const [annual, setAnnual] = useState(false)
  const { currency, rate, rateStatus } = usePricingCurrency(locale)
  const { pending, error, checkout } = useCheckout(locale)
  const cancelled = useCancelledNotice()
  // data-theme: la página es oscura aunque el visitante tenga el tema claro;
  // así --danger y --danger-soft (tokens.css) son los del tema oscuro.
  return <div className="pricing-page" data-theme="dark">
    <div className="pricing-scene" aria-hidden="true">
      <img src={scene} srcSet={`${sceneSm} 800w, ${scene} 1672w`} sizes="100vw" alt="" width="1672" height="941" fetchPriority="high" />
      <div className="scene-light scene-light-red" /><div className="scene-light scene-light-amber" />
    </div>
    <div className="pricing-shell">
      <section className="hero" aria-labelledby="pricing-title">
        <h1 id="pricing-title">{t.heroTitle}</h1>
        <p>{t.heroText}</p>
      </section>
      <section className="pricing" id="planes" aria-labelledby="plans-title">
        <div className="section-heading">
          <div><h2 id="plans-title">{t.plansTitle}</h2><p>{t.plansText}</p></div>
          <div className="billing">
            <div className="seg" role="group" aria-label={t.periodo}>
              <button type="button" aria-pressed={!annual} onClick={() => setAnnual(false)}>{t.mensual}</button>
              <button type="button" aria-pressed={annual} onClick={() => setAnnual(true)}>{t.anual} <span>{t.gratis}</span></button>
            </div>
          </div>
        </div>
        <div role="status">{cancelled && <p className="checkout-notice">{t.pagoCancelado}</p>}</div>
        <div className="plan-grid">
          {planes.filter(isPaidPlan).map(plan => {
            const price = planPrice(plan, currency, annual, rate)
            const count = plan.servicios
            // Checkout cobra siempre en USD: si el precio se ve en colones,
            // el monto real va escrito junto al botón.
            const usd = planPrice(plan, 'USD', annual, null)
            const charge = usd && price?.currency !== 'USD' ? pricingMoney(annual ? usd.yearly : usd.monthly, 'USD', locale) : null
            const loading = pending === plan.id
            // Otro plan abriendo el pago: este botón no hace nada (useCheckout
            // ignora el clic) y se ve deshabilitado, pero sigue enfocable.
            const blocked = pending !== null && !loading
            const planError = error?.plan === plan.id ? error.message : null
            return <article className={`plan plan-${count}`} key={plan.id} aria-labelledby={`plan-${plan.id}-title`}>
              <div className="plan-heading"><h3 id={`plan-${plan.id}-title`}>{plan.nombre}</h3>{plan.destacado && <span>{t.masElegido}</span>}</div>
              <p className="plan-description">{plan.paraQuien}</p>
              <div className="price">{price ? pricingMoney(price.monthly, price.currency, locale) : t.aCotizar}{price && <small>{t.porMes} · {price.currency}</small>}</div>
              <p className="bill-note">{annual && price ? `${pricingMoney(price.yearly, price.currency, locale)} ${price.currency} ${t.facturadosAlAnio}` : `${t.facturacionMensual} ${price?.currency ?? currency}`}
                {price?.currency !== currency && <><br />{rateStatus === 'loading' ? t.consultando : t.sinConversion}</>}
              </p>
              <div className="plan-art">
                <p>{count === 1 ? t.eligeUno : t.combina(count)}</p>
                <ul className="service-stack" data-count={count} aria-label={t.aSuEleccion(count)}>
                  {Array.from({ length: count }, (_, index) => <li className="service-card choice-card" key={index}><span className="sr-only">{t.servicioN(index + 1)}</span><GraphiteCard /></li>)}
                </ul>
                <a className="catalog-link" href="#servicios">{t.verServicios} <span aria-hidden="true">↓</span></a>
              </div>
              <button
                type="button"
                className="button checkout-button"
                aria-busy={loading || undefined}
                aria-disabled={blocked || undefined}
                aria-describedby={planError ? `plan-${plan.id}-error` : undefined}
                onClick={() => void checkout(plan.id, annual)}
              >
                {loading
                  ? <>{t.abriendoPago}<Spinner /></>
                  : <>{t.contratar(count)}<span aria-hidden="true">↗</span></>}
              </button>
              {planError && <p className="checkout-error" id={`plan-${plan.id}-error`} role="alert">{planError}</p>}
              {charge && <p className="checkout-charge">{t.seCobra(charge, annual)}</p>}
              <PoliticasPlan />
              <p className="includes">{t.incluye}</p>
              <ul className="features">{plan.incluye.map(feature => <li key={feature}><svg viewBox="0 0 16 18" aria-hidden="true"><path d="m2 9 4 4 8-9" /></svg><span>{feature}</span></li>)}</ul>
            </article>
          })}
        </div>
        <p className="checkout-note">{t.pagoSeguro}</p>
        <BillingTerms />
        <p className="sr-only" role="status">{t.estado(annual, currency, currency === 'CRC' && rateStatus !== 'ready')}</p>
      </section>
      <section className="custom" aria-labelledby="custom-title">
        <div className="custom-copy"><span className="custom-type">{t.customType}</span><h2 id="custom-title">{t.customTitle}</h2><p>{t.customText}</p><Link className="button proposal-button" to="/get-started?plan=medida">{t.customCta} <span aria-hidden="true">↗</span></Link><PoliticasPlan /></div>
        <div className="premium-art" aria-hidden="true"><div className="premium-card">
          <span className="premium-brand">SoftRent <span>Premium</span></span>
          <img src={symbol} width="80" height="80" alt="" />
          <span className="premium-signature">{t.premiumSignature}<span>{t.premiumSub}</span></span>
        </div></div>
        <div className="custom-details"><p>{t.customDetailsTitle}</p><ul>{t.customDetails.map(d => <li key={d}>{d}</li>)}</ul><span>{t.customFoot}</span></div>
      </section>
      <ServiceCatalog />
      {/* Las mismas preguntas van al JSON-LD FAQPage de /pricing. */}
      <div className="pricing-faq" data-theme="dark">
        <PreguntasLista preguntas={faq} />
      </div>
    </div>
  </div>
}
