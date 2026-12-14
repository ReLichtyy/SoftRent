import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import symbol from '../../assets/brand/softrent-symbol.webp'
import scene from '../../assets/precios/hero-ferrari-dark.webp'
import sceneSm from '../../assets/precios/hero-ferrari-dark-800.webp'
import { Spinner } from '../../components/ui/Spinner'
import { planes } from '../../content/planes'
import type { Plan } from '../../content/types'
import { CHECKOUT_CLIENT_MESSAGES, CheckoutError, startCheckout } from '../../lib/checkout'
import { CHECKOUT_CANCELLED_PARAM, CHECKOUT_CANCELLED_VALUE } from '../../lib/checkout-routes'
import { isPaidPlanId, type PaidPlanId } from '../../lib/paid-plans'
import { planPrice, pricingMoney } from '../../lib/pricing'
import { usePricingCurrency } from './usePricingCurrency'
import './precios.css'

const services = [
  { id: 'web', category: 'Presencia', cardTitle: <>Web<br />+ Chatbot.</>, title: <>Página Web<br />+ Chatbot</>, foot: 'Su negocio. Siempre disponible.', description: 'Su presencia en línea y un asistente para atender a sus clientes, en un mismo servicio.', features: ['Página para su negocio', 'Respuestas a preguntas frecuentes', 'Registro de datos de sus clientes'], label: 'Presencia y atención' },
  { id: 'booking', category: 'Agenda', cardTitle: 'Reservas.', title: 'Reservas', foot: 'Cada cita, en su lugar.', description: 'Cada cita en su lugar. Sus clientes eligen un horario y usted mantiene su agenda organizada.', features: ['Reservas según disponibilidad', 'Agenda centralizada', 'Confirmaciones y recordatorios'], label: 'Agenda y organización' },
  { id: 'payments', category: 'Pagos', cardTitle: 'Cobros.', title: 'Cobros', foot: 'El siguiente paso, resuelto.', description: 'Dé seguimiento a sus pagos y pendientes desde un solo lugar, con menos tareas manuales.', features: ['Gestión de cobros por SINPE', 'Recordatorios de pago', 'Seguimiento de comprobantes'], label: 'Pagos y seguimiento' },
  { id: 'invoicing', category: 'Control', cardTitle: 'Facturación.', title: 'Facturación', foot: 'Todo en orden.', description: 'Conecte sus ventas y servicios con la emisión de facturas electrónicas para su negocio.', features: ['Facturación electrónica', 'Facturas de sus ventas y visitas', 'Integración con su operación'], label: 'Facturas y control' },
]

function GraphiteCard({ category = 'Servicios', title = <>A su<br />elección.</>, foot = 'Un servicio. Usted elige.' }: { category?: string; title?: ReactNode; foot?: string }) {
  return <span className="graphite-face" aria-hidden="true">
    <span className="graphite-top"><span>SoftRent</span><span>{category}</span></span>
    <img className="graphite-mark" src={symbol} width="116" height="116" alt="" />
    <span className="graphite-title">{title}</span>
    <span className="graphite-foot">{foot}</span>
  </span>
}

function ServiceCatalog() {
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
      <h2 id="services-title">Elija sus servicios.<br /><span>Combine lo que necesita.</span></h2>
      <p>Cada tarjeta representa un servicio. Elija uno, combine dos o reúna tres según su plan. Página Web + Chatbot cuenta como un solo servicio.</p>
    </div>
    <div className="catalog-grid" ref={grid}>
      {services.map(service => <article className={`catalog-card catalog-${service.id}`} key={service.id} aria-labelledby={`service-${service.id}-title`}>
        <div className="catalog-visual"><GraphiteCard category={service.category} title={service.cardTitle} foot={service.foot} /></div>
        <h3 id={`service-${service.id}-title`}>{service.title}</h3>
        <p>{service.description}</p>
        <ul>{service.features.map(feature => <li key={feature}>{feature}</li>)}</ul>
        <span className="catalog-card-bottom">{service.label}</span>
      </article>)}
    </div>
    <a className="catalog-back" href="#planes">Volver a elegir mi plan <span aria-hidden="true">↑</span></a>
  </section>
}

/* Planes que se pagan en línea con Stripe (los de 1, 2 y 3 servicios). */
type PaidPlan = Plan & { id: PaidPlanId; servicios: number }
const paidPlans = planes.filter((plan): plan is PaidPlan => isPaidPlanId(plan.id) && plan.servicios !== undefined)

const sinSuscripcion = () => () => {}

/**
 * Aviso al volver de Stripe con «Volver» (cancel_url de src/server/checkout.ts,
 * `?pago=cancelado#planes`). El prerender no conoce la query: el texto entra
 * después de hidratar en una región live ya montada (vacía), así el lector
 * de pantalla lo anuncia. Luego se quita la query de la URL (conservando
 * #planes) para que recargar o compartir el enlace no repita el aviso; el
 * aviso sigue visible porque la query se leyó al montar.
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
function useCheckout() {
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
      const url = await startCheckout({ plan, ciclo: annual ? 'anual' : 'mensual' })
      window.location.assign(url)
    } catch (caught) {
      console.error('[checkout]', caught)
      const message = caught instanceof CheckoutError ? caught.message : CHECKOUT_CLIENT_MESSAGES.unexpected
      busy.current = false
      setPending(null)
      setError({ plan, message })
    }
  }

  return { pending, error, checkout }
}

export function Precios() {
  const [annual, setAnnual] = useState(false)
  const { currency, chooseCurrency, rate, rateStatus } = usePricingCurrency()
  const { pending, error, checkout } = useCheckout()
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
        <h1 id="pricing-title">Un plan para cada<br /><span>etapa de su negocio.</span></h1>
        <p>Empiece con lo que necesita hoy. Combine sus servicios en un solo sistema y sume más cuando su negocio lo necesite.</p>
      </section>
      <section className="pricing" id="planes" aria-labelledby="plans-title">
        <div className="section-heading">
          <div><h2 id="plans-title">Elija su punto de partida</h2><p>Sus servicios, a su ritmo.</p></div>
          <div className="billing">
            <div className="seg" role="group" aria-label="Periodo de pago">
              <button type="button" aria-pressed={!annual} onClick={() => setAnnual(false)}>Mensual</button>
              <button type="button" aria-pressed={annual} onClick={() => setAnnual(true)}>Anual <span>2 meses gratis</span></button>
            </div>
            <div className="seg currency" role="group" aria-label="Moneda">
              <button type="button" aria-pressed={currency === 'CRC'} onClick={() => chooseCurrency('CRC')}>CRC ₡</button>
              <button type="button" aria-pressed={currency === 'USD'} onClick={() => chooseCurrency('USD')}>USD $</button>
            </div>
          </div>
        </div>
        <div role="status">{cancelled && <p className="checkout-notice">Pago cancelado: no se hizo ningún cobro. Puede elegir un plan cuando quiera.</p>}</div>
        <div className="plan-grid">
          {paidPlans.map(plan => {
            const price = planPrice(plan, currency, annual, rate)
            const count = plan.servicios
            const loading = pending === plan.id
            // Otro plan abriendo el pago: este botón no hace nada (useCheckout
            // ignora el clic) y se ve deshabilitado, pero sigue enfocable.
            const blocked = pending !== null && !loading
            const planError = error?.plan === plan.id ? error.message : null
            return <article className={`plan plan-${count}`} key={plan.id} aria-labelledby={`plan-${plan.id}-title`}>
              <div className="plan-heading"><h3 id={`plan-${plan.id}-title`}>{plan.nombre}</h3>{plan.destacado && <span>Más elegido</span>}</div>
              <p className="plan-description">{plan.paraQuien}</p>
              <div className="price">{price ? pricingMoney(price.monthly, price.currency) : 'A cotizar'}<small>/mes</small></div>
              <p className="bill-note">{annual && price ? `${pricingMoney(price.yearly, price.currency)} facturados al año` : 'Facturación mensual'}
                {price?.currency !== currency && <><br />{rateStatus === 'loading' ? 'Consultando conversión a colones…' : 'Conversión no disponible; precio en USD.'}</>}
              </p>
              <div className="plan-art">
                <p>{count === 1 ? 'Elija el servicio que necesita' : `Combine ${count} servicios a su elección`}</p>
                <ul className="service-stack" data-count={count} aria-label={`${count} ${count === 1 ? 'servicio' : 'servicios'} a su elección`}>
                  {Array.from({ length: count }, (_, index) => <li className="service-card choice-card" key={index}><span className="sr-only">Servicio {index + 1} a su elección</span><GraphiteCard /></li>)}
                </ul>
                <a className="catalog-link" href="#servicios">Ver servicios disponibles <span aria-hidden="true">↓</span></a>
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
                  ? <>Abriendo el pago…<Spinner /></>
                  : <>Contratar {count} {count === 1 ? 'servicio' : 'servicios'}<span aria-hidden="true">↗</span></>}
              </button>
              {planError && <p className="checkout-error" id={`plan-${plan.id}-error`} role="alert">{planError}</p>}
              <p className="includes">Lo que incluye su plan</p>
              <ul className="features">{plan.incluye.map(feature => <li key={feature}><svg viewBox="0 0 16 18" aria-hidden="true"><path d="m2 9 4 4 8-9" /></svg><span>{feature}</span></li>)}</ul>
            </article>
          })}
        </div>
        <p className="checkout-note">Se cobra en dólares (US$) con tarjeta. Pago seguro con Stripe.</p>
        <p className="sr-only" role="status">Pago {annual ? 'anual' : 'mensual'}. {currency === 'CRC' && rateStatus !== 'ready' ? 'Primer plan en dólares; otros planes en colones.' : `Precios en ${currency === 'CRC' ? 'colones' : 'dólares'}.`}</p>
      </section>
      <section className="custom" aria-labelledby="custom-title">
        <div className="custom-copy"><span className="custom-type">A la medida</span><h2 id="custom-title">Su negocio no cabe<br />en un plan. <em>Lo entendemos.</em></h2><p>Una solución empresarial diseñada alrededor de sus procesos, su equipo y sus objetivos.</p><Link className="button proposal-button" to="/comenzar?plan=medida">Diseñemos su solución <span aria-hidden="true">↗</span></Link></div>
        <div className="premium-art" aria-hidden="true"><div className="premium-card">
          <span className="premium-brand">SoftRent <span>Premium</span></span>
          <img src={symbol} width="80" height="80" alt="" />
          <span className="premium-signature">A la medida<span>Diseñado para su negocio</span></span>
        </div></div>
        <div className="custom-details"><p>Una propuesta personalizada.</p><ul><li>Todos sus servicios en un solo sistema</li><li>Integraciones especiales</li><li>Varios departamentos o sucursales</li><li>Acompañamiento dedicado</li></ul><span>Conversaciones · Agenda · Cobros · Facturación</span></div>
      </section>
      <ServiceCatalog />
    </div>
  </div>
}
