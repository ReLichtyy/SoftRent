import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { X } from '@phosphor-icons/react'
import { useChat } from '../../lib/chat/useChat'
import * as motorEs from '../../lib/chat/engine'
import * as motorEn from '../../lib/chat/engine.en'
import { useLocale } from '../../i18n/useLocale'
import { Input } from '../ui/Input'
import { Button } from '../ui/Button'
import { Checkbox } from '../ui/Checkbox'
import { Container } from '../layout/Container'
import { cn } from '../../lib/cn'

const TEXTOS = {
  es: {
    hablando: 'Hablando de',
    faltan: 'Necesitamos su nombre y un WhatsApp o correo para responderle.',
    permiso: 'Necesitamos su permiso para escribirle.',
    nombre: 'Nombre',
    negocio: 'Negocio',
    contacto: 'Contacto',
    necesidad: 'Necesidad',
    porDefinir: 'Por definir en la conversación',
    origen: 'Origen: chatbot del sitio',
    gracias: 'Gracias. Su solicitud quedó lista para que una persona de SoftRent le escriba en menos de un día hábil.',
    asunto: 'Diagnóstico SoftRent',
    suNombre: 'Su nombre',
    whatsappCorreo: 'WhatsApp o correo',
    queNecesita: 'Qué necesita, en una línea',
    acepto: 'Acepto que SoftRent use estos datos para escribirme.',
    enviar: 'Enviar',
    abrir: 'Abrir el asistente de SoftRent',
    pregunta: '¿Tiene una pregunta?',
    asistente: 'Asistente de SoftRent',
    asistenteCorto: 'Asistente SoftRent',
    cerrar: 'Cerrar el chat',
    enviada: 'Solicitud enviada. Le respondemos en menos de un día hábil.',
    cerrarAviso: 'Cerrar el aviso de privacidad',
    escriba: 'Escriba su pregunta',
  },
  en: {
    hablando: 'Talking about',
    faltan: 'We need your name and a WhatsApp number or email to reply.',
    permiso: 'We need your permission to write to you.',
    nombre: 'Name',
    negocio: 'Business',
    contacto: 'Contact',
    necesidad: 'Need',
    porDefinir: 'To be defined in the conversation',
    origen: 'Source: website chatbot',
    gracias: 'Thank you. Your request is ready for a person from SoftRent to write to you within one business day.',
    asunto: 'SoftRent discovery',
    suNombre: 'Your name',
    whatsappCorreo: 'WhatsApp or email',
    queNecesita: 'What you need, in one line',
    acepto: 'I agree that SoftRent may use this information to contact me.',
    enviar: 'Send',
    abrir: 'Open the SoftRent assistant',
    pregunta: 'Have a question?',
    asistente: 'SoftRent assistant',
    asistenteCorto: 'SoftRent Assistant',
    cerrar: 'Close the chat',
    enviada: 'Request sent. We’ll reply within one business day.',
    cerrarAviso: 'Close the privacy notice',
    escriba: 'Type your question',
  },
}

/** Chip del submódulo activo (regla 2): "Hablando de: Citas". */
function ModuleChip({ modulo }: { modulo: string }) {
  const t = TEXTOS[useLocale()]
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-info-soft px-2.5 py-0.5 text-xs font-medium text-info">
      {t.hablando}: {modulo}
    </span>
  )
}

/** Formulario de captura de lead y traspaso (3.5). */
function LeadCapture({
  onEnviado,
}: {
  onEnviado: (resumen: string) => void
}) {
  const t = TEXTOS[useLocale()]
  const [nombre, setNombre] = useState('')
  const [negocio, setNegocio] = useState('')
  const [contacto, setContacto] = useState('')
  const [necesidad, setNecesidad] = useState('')
  const [consentimiento, setConsentimiento] = useState(false)
  const [error, setError] = useState('')

  function enviar() {
    if (!nombre.trim() || !contacto.trim()) {
      setError(t.faltan)
      return
    }
    if (!consentimiento) {
      setError(t.permiso)
      return
    }
    const brief = [
      `${t.nombre}: ${nombre}`,
      `${t.negocio}: ${negocio}`,
      `${t.contacto}: ${contacto}`,
      `${t.necesidad}: ${necesidad || t.porDefinir}`,
      t.origen,
    ].join('\n')
    onEnviado(t.gracias)
    window.location.href = `mailto:support@softrent.dev?subject=${encodeURIComponent(
      `${t.asunto} - ${negocio || nombre}`,
    )}&body=${encodeURIComponent(brief)}`
  }

  return (
    <div className="space-y-2.5 border-t border-border bg-surface p-3">
      <p className="text-xs font-medium text-ink">Para que le escribamos:</p>
      <div className="grid grid-cols-2 gap-2.5">
        <Input
          label={t.suNombre}
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          className="col-span-1"
        />
        <Input
          label={t.negocio}
          value={negocio}
          onChange={(e) => setNegocio(e.target.value)}
        />
      </div>
      <Input
        label={t.whatsappCorreo}
        value={contacto}
        onChange={(e) => setContacto(e.target.value)}
      />
      <Input
        label={t.queNecesita}
        value={necesidad}
        onChange={(e) => setNecesidad(e.target.value)}
      />
      <Checkbox
        label={t.acepto}
        checked={consentimiento}
        onChange={(e) => setConsentimiento(e.target.checked)}
      />
      {error && <p className="text-xs text-danger">{error}</p>}
      <Button size="sm" className="w-full" onClick={enviar}>
        {t.enviar}
      </Button>
    </div>
  )
}

/** Chatbot del sitio (sección 3.5): launcher flotante y ventana
 * de chat con módulo core + submódulo de demo activo. */
export default function Chat() {
  const locale = useLocale()
  const t = TEXTOS[locale]
  const { nombreDemo, avisoPrivacidad } = locale === 'en' ? motorEn : motorEs
  const chat = useChat(locale)
  const [texto, setTexto] = useState('')
  const [mostrarPrivacidad, setMostrarPrivacidad] = useState(true)
  const listaRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const launcherRef = useRef<HTMLButtonElement>(null)

  const abierto = chat.estado !== 'cerrado'

  /* Enfoque controlado y anuncios de mensajes nuevos. */
  useEffect(() => {
    if (abierto) {
      inputRef.current?.focus()
    } else {
      launcherRef.current?.focus()
    }
  }, [abierto])

  useEffect(() => {
    listaRef.current?.scrollTo({ top: listaRef.current.scrollHeight })
  }, [chat.mensajes.length, chat.estado])

  /* Entrada del launcher cuando el chunk termina de cargar. */
  const launcherAnimRef = useRef<HTMLButtonElement | null>(null)
  const cerrado = !abierto
  useEffect(() => {
    const el = launcherAnimRef.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    gsap.fromTo(
      el,
      { opacity: 0, y: 8 },
      { opacity: 1, y: 0, duration: 0.32, ease: 'power2.out', delay: 0.8 },
    )
  }, [cerrado])

  return (
    <Container className="pointer-events-none fixed inset-x-0 bottom-5 z-50 flex justify-end">
      {!abierto && (
        <button
          ref={(n) => { launcherRef.current = n; launcherAnimRef.current = n }}
          type="button"
          onClick={chat.abrir}
          aria-label={t.abrir}
          className="group pointer-events-auto flex h-[46px] items-center gap-2.5 rounded-full bg-surface/95 pr-5 pl-4 font-display text-lg text-ink italic shadow-[inset_0_0_0_1px_var(--border),var(--elev-sm)] outline-none transition-transform duration-200 ease-[var(--ease-out)] active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg)]"
        >
          {/* Nota al margen: papel, cursiva y el punto de marca. El rojo
           * queda para Comenzar en el navbar. */}
          <span
            aria-hidden="true"
            className="size-2 shrink-0 rounded-full bg-brand shadow-[0_0_0_3px_color-mix(in_srgb,var(--brand)_18%,transparent)]"
          />
          <span className="relative after:absolute after:inset-x-0 after:bottom-px after:h-px after:origin-left after:scale-x-0 after:bg-current after:transition-transform after:duration-300 after:ease-[var(--ease-out)] group-hover:after:scale-x-100 group-focus-visible:after:scale-x-100">
            {t.pregunta}
          </span>
        </button>
      )}

      {abierto && (
        <div
          role="dialog"
          aria-label={t.asistente}
          className={cn(
            'pointer-events-auto fixed flex flex-col overflow-hidden rounded-md border border-border bg-surface text-ink shadow-lg',
            'inset-x-3 bottom-3 top-14',
            'sm:static sm:h-[560px] sm:max-h-[calc(100dvh-2.5rem)] sm:w-[380px]',
          )}
        >
          <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
            <div className="min-w-0">
              <p className="text-sm font-medium">{t.asistenteCorto}</p>
              {chat.moduloActivo && (
                <ModuleChip modulo={nombreDemo(chat.moduloActivo)} />
              )}
            </div>
            <button
              type="button"
              onClick={chat.cerrar}
              aria-label={t.cerrar}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-sm text-ink-muted outline-none transition-colors hover:bg-surface-sunken hover:text-ink focus-visible:ring-2 focus-visible:ring-focus"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <div
            ref={listaRef}
            className="flex-1 space-y-2.5 overflow-y-auto px-4 py-4"
            aria-live="polite"
          >
            {chat.mensajes.map((m) => (
              <div
                key={m.id}
                className={cn(
                  'max-w-[85%] rounded-md px-3 py-2 text-sm leading-relaxed',
                  m.autor === 'bot'
                    ? 'bg-surface-sunken text-ink'
                    : 'ms-auto bg-accent text-on-accent',
                )}
              >
                {m.texto}
              </div>
            ))}
            {chat.estado === 'escribiendo' && (
              <div className="flex w-fit items-center gap-1 rounded-md bg-surface-sunken px-3 py-2.5">
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-ink-muted" />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-ink-muted [animation-delay:150ms]" />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-ink-muted [animation-delay:300ms]" />
              </div>
            )}
          </div>

          {chat.quickReplies.length > 0 && chat.estado !== 'enviado' && (
            <div className="flex flex-wrap gap-2 border-t border-border px-4 py-2.5">
              {chat.quickReplies.map((opcion) => (
                <button
                  key={opcion}
                  type="button"
                  onClick={() => chat.enviar(opcion)}
                  className="rounded-full border border-border px-3.5 py-1.5 text-xs text-ink-muted outline-none transition-colors hover:border-accent hover:text-accent-text focus-visible:ring-2 focus-visible:ring-focus"
                >
                  {opcion}
                </button>
              ))}
            </div>
          )}

          {chat.estado === 'lead' && (
            <LeadCapture onEnviado={chat.leadEnviado} />
          )}

          {chat.estado === 'enviado' && (
            <p className="border-t border-border px-4 py-3 text-xs text-ink-muted">
              {t.enviada}
            </p>
          )}

          {mostrarPrivacidad && (
            <div className="flex items-start justify-between gap-2 border-t border-border bg-surface-sunken px-4 py-2.5">
              <p className="text-[0.6875rem] leading-snug text-ink-muted">
                {avisoPrivacidad}
              </p>
              <button
                type="button"
                onClick={() => setMostrarPrivacidad(false)}
                aria-label={t.cerrarAviso}
                className="shrink-0 text-ink-muted outline-none transition-colors hover:text-ink focus-visible:ring-2 focus-visible:ring-focus"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}

          {chat.estado !== 'lead' && chat.estado !== 'enviado' && (
            <form
              className="flex items-center gap-2 border-t border-border p-3"
              onSubmit={(e) => {
                e.preventDefault()
                chat.enviar(texto)
                setTexto('')
              }}
            >
              <input
                ref={inputRef}
                value={texto}
                onChange={(e) => setTexto(e.target.value)}
                placeholder={t.escriba}
                aria-label={t.escriba}
                className="w-full rounded-sm border border-border-strong bg-surface px-3 py-2 text-base text-ink placeholder:text-ink-subtle outline-none transition-colors hover:border-ink-muted focus:border-focus focus:shadow-[0_0_0_1px_var(--focus-ring)]"
              />
              <Button type="submit" size="sm" className="shrink-0">
                {t.enviar}
              </Button>
            </form>
          )}
        </div>
      )}
    </Container>
  )
}
