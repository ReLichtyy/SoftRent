import { useEffect, useRef, useState } from 'react'
import { Link } from '../../i18n/Link'
import { ArrowRight, CalendarBlank, ChatCircleText, Check, Pause, Play } from '@phosphor-icons/react'
import { Button } from '../ui/Button'
import { LinkButton } from '../ui/LinkButton'
import { HeroLiveDemo } from './HeroLiveDemo'
import '../../styles/hero-showcase.css'
import { useT } from '../../i18n/useLocale'

const textos = {
  es: {
    title: <>Tu negocio, potenciado por <span className="hs-title-ai">IA</span>.<br /><span>Pregunta. Agenda. Haz que avance.</span></>,
    usos: 'Qué puedes hacer',
    uso1: 'Pregúntale a tu negocio',
    uso2: 'Automatiza tareas',
    probar: 'Prueba tu sistema con IA',
    demos: 'Explorar demos',
    integrada: 'IA integrada, software a tu medida',
    agenda: 'Su agenda',
    empieza: 'Todo empieza con una cita.',
    dias: ['L', 'M', 'M', 'J', 'V', '12', '13', '14', '15', '16'],
    consulta: 'Consulta inicial',
    confirmada: '09:00 · Confirmada',
    seguimiento: 'Seguimiento',
    porConfirmar: '10:30 · Por confirmar',
    nota: 'Demo con datos de ejemplo. Las acciones son simuladas.',
    conectado: 'Todo conectado',
    actividad: [['Conversación atendida', 'Asistente de WhatsApp'], ['Cita confirmada', 'Agenda sincronizada'], ['Recordatorio preparado', 'Seguimiento automático']],
    negocio: 'Tu negocio, conectado',
    probarIa: 'Probar IA',
    reducidas: 'Animaciones reducidas',
    activar: 'Activar animaciones',
    pausar: 'Pausar animaciones',
  },
  en: {
    title: <>Your business, powered by <span className="hs-title-ai">AI</span>.<br /><span>Ask. Book. Keep it moving.</span></>,
    usos: 'What you can do',
    uso1: 'Ask your business',
    uso2: 'Automate tasks',
    probar: 'Try your AI system',
    demos: 'Explore demos',
    integrada: 'Built-in AI, software made for you',
    agenda: 'Your calendar',
    empieza: 'It all starts with an appointment.',
    dias: ['M', 'T', 'W', 'T', 'F', '12', '13', '14', '15', '16'],
    consulta: 'First consultation',
    confirmada: '09:00 · Confirmed',
    seguimiento: 'Follow-up',
    porConfirmar: '10:30 · To confirm',
    nota: 'Demo with sample data. Actions are simulated.',
    conectado: 'All connected',
    actividad: [['Conversation handled', 'WhatsApp assistant'], ['Appointment confirmed', 'Calendar synced'], ['Reminder ready', 'Automatic follow-up']],
    negocio: 'Your business, connected',
    probarIa: 'Try AI',
    reducidas: 'Reduced motion',
    activar: 'Turn animations on',
    pausar: 'Pause animations',
  },
}

/** The approved model hero, mounted directly with the site's real components. */
export default function Hero() {
  const t = useT(textos)
  const [paused, setPaused] = useState(false)
  // false en el primer render, igual que en el prerender; la preferencia
  // real se lee al montar.
  const [reducedMotion, setReducedMotion] = useState(false)
  const [visible, setVisible] = useState(true)
  const previewRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onPreference = () => setReducedMotion(preference.matches)
    onPreference()
    let inView = true
    const onVisibility = () => setVisible(inView && !document.hidden)
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting
      onVisibility()
    })
    if (previewRef.current) observer.observe(previewRef.current)
    preference.addEventListener('change', onPreference)
    document.addEventListener('visibilitychange', onVisibility)
    onVisibility()
    return () => {
      observer.disconnect()
      preference.removeEventListener('change', onPreference)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  function focusDemo() {
    const preview = previewRef.current
    preview?.querySelector<HTMLButtonElement>('[role="tab"][aria-selected="true"]')?.focus({ preventScroll: true })
    preview?.scrollIntoView({ block: 'center', behavior: reducedMotion || paused ? 'instant' : 'smooth' })
  }

  return (
    <section className="hero-showcase" data-theme="dark"
      data-motion={paused || reducedMotion || !visible ? 'paused' : 'running'} aria-labelledby="home-hero-title">
      <div className="hs-intro">
        <h1 id="home-hero-title">{t.title}</h1>
        <ul className="hs-use-cases" aria-label={t.usos}>
          <li>{t.uso1}</li>
          <li>{t.uso2}</li>
        </ul>
        <div className="hs-actions">
          <Button onClick={focusDemo} className="hs-cta">{t.probar} <ArrowRight size={17} aria-hidden="true" /></Button>
          <LinkButton to="/demos" variant="secondary" className="hs-cta"><CalendarBlank size={17} aria-hidden="true" />{t.demos}</LinkButton>
        </div>
        <Link to="/solutions" className="hs-text-link">{t.integrada} <ArrowRight size={13} aria-hidden="true" /></Link>
      </div>

      <div className="hs-preview">
        <div ref={previewRef} className="hs-workspace">
          <div className="hs-scene">
            <div className="hs-background" aria-hidden="true" />
            <aside className="hs-context hs-agenda" aria-hidden="true">
              <div className="hs-context-title"><CalendarBlank size={15} />{t.agenda}</div>
              <p className="hs-context-date">{t.empieza}</p>
              <div className="hs-calendar">{t.dias.map((day, i) => <span key={i} className={day === '14' ? 'is-selected' : undefined}>{day}</span>)}</div>
              <div className="hs-appointment"><span className="hs-dot" /><div>{t.consulta}<small>{t.confirmada}</small></div></div>
              <div className="hs-appointment"><span className="hs-dot hs-muted" /><div>{t.seguimiento}<small>{t.porConfirmar}</small></div></div>
            </aside>
            <div className="hs-live-demo">
              <HeroLiveDemo showcase />
              <p className="hero-demo-note">{t.nota}</p>
            </div>
            <aside className="hs-context hs-activity" aria-hidden="true">
              <div className="hs-context-title"><Check size={15} />{t.conectado}</div>
              {t.actividad.map(([title, subtitle]) =>
                <div className="hs-activity-row" key={title}><span className="hs-dot" /><div>{title}<small>{subtitle}</small></div></div>)}
            </aside>
            <div className="hs-dock">
              <span><span className="hs-dot" />{t.negocio}</span>
              <button type="button" onClick={focusDemo}><ChatCircleText size={14} aria-hidden="true" />{t.probarIa}</button>
              <button type="button" className="hs-motion" disabled={reducedMotion}
                aria-label={reducedMotion ? t.reducidas : paused ? t.activar : t.pausar}
                title={reducedMotion ? t.reducidas : paused ? t.activar : t.pausar}
                aria-pressed={paused || reducedMotion} onClick={() => setPaused(value => !value)}>
                {paused || reducedMotion ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
