import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type ReactNode,
} from 'react'
import { useSearchParams } from 'react-router-dom'
import { Link } from '../../i18n/Link'
import gsap from 'gsap'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle,
  Question,
} from '@phosphor-icons/react'
import { Container } from '../../components/layout/Container'
import { Section } from '../../components/layout/Section'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Checkbox } from '../../components/ui/Checkbox'
import { DragAndDrop, type ArchivoContexto } from '../../components/ui/DragAndDrop'
import {
  FieldError,
  controlStyles,
  labelStyles,
} from '../../components/ui/FieldMessage'
import { Input } from '../../components/ui/Input'
import { LinkButton } from '../../components/ui/LinkButton'
import { Select } from '../../components/ui/Select'
import { demoIcon } from '../../lib/demo-icons'
import { bytes } from '../../lib/format'
import { cn } from '../../lib/cn'
import { track } from '../../lib/analytics'
import * as demosEs from '../../content/demos'
import * as demosEn from '../../content/en/demos'
import * as planesEs from '../../content/planes'
import * as planesEn from '../../content/en/planes'
import * as solucionesEs from '../../content/soluciones'
import * as solucionesEn from '../../content/en/soluciones'
import { useLocale } from '../../i18n/useLocale'
import type { DemoId } from '../../content/types'

type Industria = DemoId | 'otro'
type Canal = 'WhatsApp' | 'Correo'
type Datos = {
  nombre: string
  negocio: string
  whatsapp: string
  canal: Canal | ''
  correo: string
  tamano: string
}
type CampoContacto = 'nombre' | 'negocio' | 'whatsapp' | 'canal' | 'correo'

const CANALES: Canal[] = ['WhatsApp', 'Correo']

const TEXTOS = {
  es: {
    tamanos: ['Solo yo', '2 a 3 personas', '4 a 9 personas', '10 o más'],
    pasos: ['Contacto', 'Su negocio', 'Listo'],
    canal: { WhatsApp: 'WhatsApp', Correo: 'Correo' } as Record<Canal, string>,
    errCanal: 'Elija por dónde le escribimos.',
    errObligatorio: 'Este campo es obligatorio.',
    errNombre: 'Díganos su nombre.',
    errNegocio: 'Díganos el nombre del negocio.',
    errWhatsapp: 'Escriba un número válido, con código de país si es de fuera.',
    errCorreo: 'Escriba un correo válido.',
    errIndustria: 'Elija la opción que más se parezca.',
    errDolores: 'Elija al menos una para empezar.',
    errDescMin: (n: number) => `Escriba al menos ${n} caracteres o borre el texto.`,
    errDesc: 'Cuéntenos cómo funciona su negocio o agregue un archivo.',
    errConsentimiento: 'Necesitamos su permiso para responderle por estos medios.',
    porDefinir: 'Por definir',
    otro: 'Otro',
    brief: {
      nombre: 'Nombre',
      negocio: 'Negocio',
      industria: 'Industria',
      canal: 'Canal preferido',
      correo: 'Correo',
      tamano: 'Tamaño del equipo',
      como: 'Cómo funciona el negocio',
      resolver: 'Qué quiere resolver:',
      contexto: 'Contexto compartido:',
      plan: 'Plan de interés',
      origen: 'Origen: sitio web, flujo Comenzar',
      asunto: 'Diagnóstico SoftRent',
      nuevo: 'nuevo interés',
    },
    titulo: 'Cuéntenos de su negocio y le armamos la propuesta',
    progreso: 'Progreso del formulario',
    pasoDe: (n: number, total: number, nombre: string) => `Paso ${n} de ${total}: ${nombre}`,
    armamos: '¿Le armamos su Sistema con IA?',
    planInteres: 'Plan de interés',
    suNombre: 'Su nombre',
    nombreNegocio: 'Nombre del negocio',
    dondeEscribimos: '¿Dónde prefiere que le escribimos?',
    suCorreo: 'Su correo',
    seguir: 'Seguir con mi negocio',
    faltan: (n: number) => `Faltan ${n} pasos.`,
    ahora: 'Ahora, su negocio',
    queHace: '¿A qué se dedica su negocio?',
    otroTexto: 'Escriba a qué se dedica y lo vemos juntos.',
    ejemplo: 'Ejemplo: taller de motos, asesoría',
    prefiere: '¿Prefiere ver ejemplos funcionando primero?',
    veaDemos: 'Vea las demos',
    resolverPrimero: '¿Qué le gustaría resolver primero?',
    tamanoEquipo: 'Tamaño del equipo',
    intro: 'Introducción de su negocio',
    cuentenos: 'Cuéntenos cómo funciona su negocio',
    opcional: 'Opcional',
    completado: (n: number) => `Completado ${n} de 2`,
    completadoCorto: (n: number) => `Completado ${n}/2`,
    agregarArchivo: 'Agregar archivo (opcional)',
    terminar: 'Terminar',
    atras: 'Atrás',
    listoNombre: (n: string) => `Listo, ${n}`,
    correoAbierto: (canal: string) =>
      `Su correo se abrió con el mensaje completo. Si no se abrió, envíelo a support@softrent.dev. Le escribimos por ${canal} en menos de un día hábil.`,
    revise: 'Listo, revise para terminar',
    registrado: 'Su contacto ya quedó registrado. Revise que todo esté bien y envíelo.',
    leEscribimos: 'Le escribimos por',
    suNegocio: 'Su negocio',
    sinTexto: 'Sin texto',
    sinArchivos: 'Sin archivos',
    archivos: (n: number) => `${n} ${n === 1 ? 'archivo' : 'archivos'}`,
    acepto: 'Acepto que SoftRent use estos datos solo para responder mi consulta.',
    enviarCorreo: 'Enviar por correo',
    seAbre: 'Se abre su correo con el mensaje ya redactado. Le respondemos en menos de un día hábil. Al enviar, aplican nuestra',
    privacidad: 'política de privacidad',
    terminos: 'términos del servicio',
    y: 'y',
    reembolsos: 'política de reembolsos',
  },
  en: {
    tamanos: ['Just me', '2 to 3 people', '4 to 9 people', '10 or more'],
    pasos: ['Contact', 'Your business', 'Done'],
    canal: { WhatsApp: 'WhatsApp', Correo: 'Email' } as Record<Canal, string>,
    errCanal: 'Choose how we should contact you.',
    errObligatorio: 'This field is required.',
    errNombre: 'Tell us your name.',
    errNegocio: 'Tell us the name of your business.',
    errWhatsapp: 'Enter a valid number, with the country code if you’re outside Costa Rica.',
    errCorreo: 'Enter a valid email.',
    errIndustria: 'Choose the closest option.',
    errDolores: 'Choose at least one to start.',
    errDescMin: (n: number) => `Write at least ${n} characters or clear the text.`,
    errDesc: 'Tell us how your business works or add a file.',
    errConsentimiento: 'We need your permission to reply through these channels.',
    porDefinir: 'To be defined',
    otro: 'Other',
    brief: {
      nombre: 'Name',
      negocio: 'Business',
      industria: 'Industry',
      canal: 'Preferred channel',
      correo: 'Email',
      tamano: 'Team size',
      como: 'How the business works',
      resolver: 'What they want to solve:',
      contexto: 'Shared context:',
      plan: 'Plan of interest',
      origen: 'Source: website, Get started flow (English)',
      asunto: 'SoftRent discovery',
      nuevo: 'new lead',
    },
    titulo: 'Tell us about your business and we’ll put together a proposal',
    progreso: 'Form progress',
    pasoDe: (n: number, total: number, nombre: string) => `Step ${n} of ${total}: ${nombre}`,
    armamos: 'Shall we build your AI system?',
    planInteres: 'Plan of interest',
    suNombre: 'Your name',
    nombreNegocio: 'Business name',
    dondeEscribimos: 'How would you like us to contact you?',
    suCorreo: 'Your email',
    seguir: 'Continue with my business',
    faltan: (n: number) => `${n} steps left.`,
    ahora: 'Now, your business',
    queHace: 'What does your business do?',
    otroTexto: 'Tell us what you do and we’ll figure it out together.',
    ejemplo: 'Example: motorcycle repair shop, consulting',
    prefiere: 'Prefer to see working examples first?',
    veaDemos: 'See the demos',
    resolverPrimero: 'What would you like to solve first?',
    tamanoEquipo: 'Team size',
    intro: 'About your business',
    cuentenos: 'Tell us how your business works',
    opcional: 'Optional',
    completado: (n: number) => `Completed ${n} of 2`,
    completadoCorto: (n: number) => `Completed ${n}/2`,
    agregarArchivo: 'Add a file (optional)',
    terminar: 'Finish',
    atras: 'Back',
    listoNombre: (n: string) => `All set, ${n}`,
    correoAbierto: (canal: string) =>
      `Your email app opened with the full message. If it didn’t, send it to support@softrent.dev. We’ll contact you by ${canal} within one business day.`,
    revise: 'Almost done, review to finish',
    registrado: 'Your contact details are saved. Check that everything is right and send it.',
    leEscribimos: 'We’ll contact you by',
    suNegocio: 'Your business',
    sinTexto: 'No text',
    sinArchivos: 'No files',
    archivos: (n: number) => `${n} ${n === 1 ? 'file' : 'files'}`,
    acepto: 'I agree that SoftRent may use this information only to answer my inquiry.',
    enviarCorreo: 'Send by email',
    seAbre: 'Your email app opens with the message already written. We reply within one business day. By sending, our',
    privacidad: 'privacy policy',
    terminos: 'terms of service',
    y: 'and',
    reembolsos: 'refund policy',
  },
}

/** Los 6 dolores generales que se muestran: aplican a cualquier negocio.
 * Si llega uno distinto por ?problema, se agrega marcado. */
const DESCRIPCION_MIN = 20
const DESCRIPCION_MAX = 500

const DOLORES_GENERALES = [
  'after-hours-messages',
  'missed-calls',
  'disconnected-tools',
  'reports-without-answers',
  'customers-who-dont-return',
  'tied-to-the-computer',
]

const datosIniciales = (tamano: string): Datos => ({
  nombre: '',
  negocio: '',
  whatsapp: '',
  canal: '',
  correo: '',
  tamano,
})

const fichaBase =
  'rounded-md border p-4 text-left outline-none transition-[color,background-color,border-color,transform] duration-200 ease-[var(--ease-out)] active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg)]'

function fichaEstado(activa: boolean): string {
  return activa
    ? 'border-accent bg-accent-soft ring-1 ring-focus'
    : 'border-border bg-surface hover:border-ink-muted/40'
}

/** Pregunta con título y ayuda corta, usada en los grupos de fichas. */
function Pregunta({
  titulo,
  ayuda,
  children,
}: {
  titulo: string
  ayuda?: string
  children: ReactNode
}) {
  return (
    <fieldset className="min-w-0">
      <legend className="text-heading-sm text-ink">{titulo}</legend>
      {ayuda && <p className="mt-1 text-sm text-ink-muted">{ayuda}</p>}
      {children}
    </fieldset>
  )
}

/** Flujo "Comenzar" (sección 3.4.10), variante B: primero el contacto
 * (nombre, negocio, WhatsApp), después el negocio y por último la
 * revisión. El dato rescatable queda capturado en el primer paso, así
 * que abandonar a mitad no pierde al cliente. Acepta ?demo, ?plan y
 * ?problema (id de una solución, llega marcado) para precargar; el
 * brief viaja por correo a SoftRent. */
export function Comenzar() {
  const locale = useLocale()
  const t = TEXTOS[locale]
  const TAMANOS = t.tamanos
  const PASOS = t.pasos
  const { demoPorId, demos } = locale === 'en' ? demosEn : demosEs
  const { planPorId } = locale === 'en' ? planesEn : planesEs
  const { soluciones } = locale === 'en' ? solucionesEn : solucionesEs
  const [searchParams] = useSearchParams()

  const demoParam = searchParams.get('demo')
  const planParam = searchParams.get('plan')
  const problemaParam = searchParams.get('problema')
  const plan = planParam ? planPorId(planParam) : undefined

  const [paso, setPaso] = useState(1)
  const [industria, setIndustria] = useState<Industria | null>(
    demoParam && demoPorId(demoParam) ? (demoParam as DemoId) : null,
  )
  const [industriaOtra, setIndustriaOtra] = useState('')
  const [dolores, setDolores] = useState<string[]>(
    problemaParam && soluciones.some((s) => s.id === problemaParam)
      ? [problemaParam]
      : [],
  )
  const [datos, setDatos] = useState<Datos>(() => datosIniciales(TAMANOS[0]))
  const [consentimiento, setConsentimiento] = useState(false)
  const [archivos, setArchivos] = useState<ArchivoContexto[]>([])
  const [errores, setErrores] = useState<Record<string, string>>({})
  const [enviado, setEnviado] = useState(false)
  const [descripcion, setDescripcion] = useState('')

  const pasoRef = useRef<HTMLDivElement>(null)
  const descripcionRef = useRef<HTMLTextAreaElement>(null)

  /* El área de texto crece con lo que el usuario escribe. */
  useEffect(() => {
    const el = descripcionRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${el.scrollHeight}px`
  }, [descripcion, paso])

  /* Transición suave entre pasos; estática con movimiento reducido. */
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const el = pasoRef.current
    if (!el) return
    gsap.fromTo(
      el,
      { opacity: 0, y: 14 },
      { opacity: 1, y: 0, duration: 0.45, ease: 'power3.out' },
    )
  }, [paso])

  function irA(nuevo: number) {
    if (nuevo > paso) track('comenzar_paso', { paso: nuevo })
    setPaso(nuevo)
  }

  function elegirIndustria(valor: Industria) {
    setIndustria(valor)
    setErrores((prev) => ({ ...prev, industria: '' }))
  }

  function alternarDolor(id: string) {
    setDolores((prev) =>
      prev.includes(id) ? prev.filter((d) => d !== id) : [...prev, id],
    )
    setErrores((prev) => ({ ...prev, dolores: '' }))
  }

  /* Archivos de contexto: opcionales, nunca bloquean el envío. */
  function agregarArchivos(nuevos: ArchivoContexto[]) {
    setArchivos((prev) => [...prev, ...nuevos].slice(0, 5))
    track('comenzar_archivo', { total: nuevos.length })
  }

  function quitarArchivo(id: string) {
    setArchivos((prev) => prev.filter((a) => a.id !== id))
  }

  function validarCampo(campo: CampoContacto, valor: string): string {
    const v = valor.trim()
    if (campo === 'canal') return v === '' ? t.errCanal : ''
    if (campo === 'correo' && datos.canal !== 'Correo' && v === '') return ''
    if (v === '') return t.errObligatorio
    if (campo === 'nombre' && v.length < 2) return t.errNombre
    if (campo === 'negocio' && v.length < 2) return t.errNegocio
    if (campo === 'whatsapp' && !/^[+0-9][0-9\s-]{7,}$/.test(v))
      return t.errWhatsapp
    if (campo === 'correo' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v))
      return t.errCorreo
    return ''
  }

  function cambiarDato(
    campo: CampoContacto | 'tamano',
    evento: ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) {
    const valor = evento.target.value
    setDatos((prev) => ({ ...prev, [campo]: valor }))
    // Validación en tiempo real: si el campo ya marcaba error, se revalida.
    if (campo !== 'tamano') {
      setErrores((prev) =>
        prev[campo]
          ? { ...prev, [campo]: validarCampo(campo, valor) }
          : prev,
      )
    }
  }

  function validarAlSalir(campo: CampoContacto) {
    setErrores((prev) => ({ ...prev, [campo]: validarCampo(campo, datos[campo]) }))
  }

  function elegirCanal(canal: Canal) {
    setDatos((prev) => ({ ...prev, canal }))
    setErrores((prev) => ({ ...prev, canal: '', correo: '' }))
  }

  function validarContacto(): boolean {
    const nuevos: Record<string, string> = {}
    ;(['nombre', 'negocio', 'whatsapp', 'canal', 'correo'] as const).forEach(
      (campo) => {
        const error = validarCampo(campo, datos[campo])
        if (error) nuevos[campo] = error
      },
    )
    setErrores(nuevos)
    return Object.keys(nuevos).length === 0
  }

  const descripcionLargo = descripcion.trim().length
  /* Cuenta lo completado: texto de 20+ caracteres y archivo; basta con uno. */
  const completados =
    Number(descripcionLargo >= DESCRIPCION_MIN) + Number(archivos.length > 0)

  function validarNegocio(): boolean {
    const nuevos: Record<string, string> = {}
    if (industria === null) nuevos.industria = t.errIndustria
    if (dolores.length === 0) nuevos.dolores = t.errDolores
    if (descripcionLargo > 0 && descripcionLargo < DESCRIPCION_MIN)
      nuevos.descripcion = t.errDescMin(DESCRIPCION_MIN)
    else if (descripcionLargo === 0 && archivos.length === 0)
      nuevos.descripcion = t.errDesc
    setErrores(nuevos)
    return Object.keys(nuevos).length === 0
  }

  function continuar() {
    if (paso === 1) {
      if (!validarContacto()) return
      // El WhatsApp ya está en mano: aunque abandone aquí, hay a quién escribirle.
      track('comenzar_contacto', { canal: datos.canal })
    }
    if (paso === 2 && !validarNegocio()) return
    setErrores({})
    irA(paso + 1)
  }

  const visibles = [
    ...DOLORES_GENERALES.flatMap((id) => soluciones.filter((s) => s.id === id)),
    ...soluciones.filter(
      (s) => dolores.includes(s.id) && !DOLORES_GENERALES.includes(s.id),
    ),
  ]

  const doloresElegidos = soluciones.filter((s) => dolores.includes(s.id))
  const industriaNombre =
    industria === null
      ? t.porDefinir
      : industria === 'otro'
        ? industriaOtra.trim() || t.otro
        : (demoPorId(industria)?.nombre.replace('SoftRent ', '') ?? t.porDefinir)

  const b = t.brief
  const canalNombre = datos.canal ? t.canal[datos.canal] : ''
  const briefLineas = [
    `${b.nombre}: ${datos.nombre}`,
    `${b.negocio}: ${datos.negocio}`,
    `${b.industria}: ${industriaNombre}`,
    `WhatsApp: ${datos.whatsapp}`,
    `${b.canal}: ${canalNombre}`,
    datos.correo.trim() ? `${b.correo}: ${datos.correo}` : '',
    datos.tamano ? `${b.tamano}: ${datos.tamano}` : '',
    descripcion.trim() ? `${b.como}:
${descripcion.trim()}` : '',
    b.resolver,
    ...doloresElegidos.map((d) => `- ${d.dolor}`),
    ...(archivos.length > 0
      ? [b.contexto, ...archivos.map((a) => `- ${a.nombre} (${bytes(a.tamano)})`)]
      : []),
    plan ? `${b.plan}: ${plan.nombre}` : '',
    b.origen,
  ].filter((linea) => linea !== '')

  const mailto = `mailto:support@softrent.dev?subject=${encodeURIComponent(
    `${b.asunto} - ${datos.negocio || b.nuevo}`,
  )}&body=${encodeURIComponent(briefLineas.join('\n'))}`

  function enviar() {
    if (!consentimiento) {
      setErrores({
        consentimiento: t.errConsentimiento,
      })
      return
    }
    track('comenzar_enviado', {
      industria: industriaNombre,
      dolores: dolores.length,
      plan: plan?.nombre ?? null,
      archivos: archivos.length,
      canal: datos.canal,
    })
    setEnviado(true)
    window.location.href = mailto
  }

  const faltan = PASOS.length - paso
  const progreso = (paso / PASOS.length) * 100

  return (
    <Section className="py-16 sm:py-24">
      <Container>
        <div className="mx-auto max-w-2xl">
          <div className="min-w-0">
            <header className="max-w-2xl">
              <h1 className="font-display text-display-sm tracking-tight text-ink sm:text-display-md">
                {t.titulo}
              </h1>
            </header>

            {/* Progreso: barra que avanza + nombre de cada paso */}
            <div className="mt-10 max-w-2xl">
              <div
                className="h-1.5 overflow-hidden rounded-full bg-surface-sunken"
                role="progressbar"
                aria-label={t.progreso}
                aria-valuemin={1}
                aria-valuemax={PASOS.length}
                aria-valuenow={paso}
                aria-valuetext={t.pasoDe(paso, PASOS.length, PASOS[paso - 1])}
              >
                <div
                  className="h-full rounded-full bg-accent transition-[width] duration-500 ease-[var(--ease-out)]"
                  style={{ width: `${progreso}%` }}
                />
              </div>
              <ol className="mt-3 flex items-center justify-between gap-2 text-sm">
                {PASOS.map((nombre, i) => {
                  const n = i + 1
                  const hecho = paso > n
                  const activo = paso === n
                  return (
                    <li
                      key={nombre}
                      aria-current={activo ? 'step' : undefined}
                      className={cn(
                        'flex items-center gap-1.5',
                        activo ? 'font-medium text-ink' : 'text-ink-muted',
                      )}
                    >
                      {hecho && (
                        <Check
                          className="size-4 text-accent-text"
                          weight="bold"
                          aria-hidden="true"
                        />
                      )}
                      {nombre}
                    </li>
                  )
                })}
              </ol>
            </div>

            <div ref={pasoRef} key={paso} className="mt-6 max-w-2xl">
              {paso === 1 && (
                <Card className="flex flex-col gap-5 sm:p-7">
                  <div>
                    <h2 className="text-heading-lg text-ink">
                      {t.armamos}
                    </h2>
                    {plan && (
                      <p className="mt-2">
                        <Badge tone="brand">{t.planInteres}: {plan.nombre}</Badge>
                      </p>
                    )}
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <Input
                      label={t.suNombre}
                      value={datos.nombre}
                      onChange={(e) => cambiarDato('nombre', e)}
                      onBlur={() => validarAlSalir('nombre')}
                      error={errores.nombre || undefined}
                      autoComplete="name"
                    />
                    <Input
                      label={t.nombreNegocio}
                      value={datos.negocio}
                      onChange={(e) => cambiarDato('negocio', e)}
                      onBlur={() => validarAlSalir('negocio')}
                      error={errores.negocio || undefined}
                      autoComplete="organization"
                    />
                  </div>
                  <Input
                    label="WhatsApp"
                    placeholder="+506 8888 8888"
                    value={datos.whatsapp}
                    onChange={(e) => cambiarDato('whatsapp', e)}
                    onBlur={() => validarAlSalir('whatsapp')}
                    error={errores.whatsapp || undefined}
                    inputMode="tel"
                    autoComplete="tel"
                  />

                  <Pregunta
                    titulo={t.dondeEscribimos}
                  >
                    <div className="mt-3 grid grid-cols-2 gap-3">
                      {CANALES.map((canal) => (
                        <button
                          key={canal}
                          type="button"
                          onClick={() => elegirCanal(canal)}
                          aria-pressed={datos.canal === canal}
                          className={cn(
                            fichaBase,
                            'flex items-center justify-between gap-2 py-3 text-sm font-medium text-ink',
                            fichaEstado(datos.canal === canal),
                          )}
                        >
                          {t.canal[canal]}
                          {datos.canal === canal && (
                            <Check
                              className="size-4 text-accent-text"
                              weight="bold"
                              aria-hidden="true"
                            />
                          )}
                        </button>
                      ))}
                    </div>
                    <FieldError id="canal-error" error={errores.canal || undefined} className="mt-2" />
                  </Pregunta>

                  {datos.canal === 'Correo' && (
                    <Input
                      label={t.suCorreo}
                      type="email"
                      value={datos.correo}
                      onChange={(e) => cambiarDato('correo', e)}
                      onBlur={() => validarAlSalir('correo')}
                      error={errores.correo || undefined}
                      autoComplete="email"
                    />
                  )}

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                    <Button type="button" size="lg" onClick={continuar}>
                      {t.seguir}
                      <ArrowRight className="size-4" aria-hidden="true" />
                    </Button>
                    <span className="text-sm text-ink-muted">
                      {t.faltan(faltan)}
                    </span>
                  </div>
                </Card>
              )}

              {paso === 2 && (
                <Card className="flex flex-col gap-7 sm:p-7">
                  <div>
                    <h2 className="text-heading-lg text-ink">
                      {t.ahora}
                    </h2>
                  </div>

                  <Pregunta
                    titulo={t.queHace}
                  >
                    <div className="mt-3 grid gap-3 sm:grid-cols-2">
                      {demos.map((demo) => {
                        const Icono = demoIcon(demo.id)
                        return (
                          <button
                            key={demo.id}
                            type="button"
                            onClick={() => elegirIndustria(demo.id)}
                            aria-pressed={industria === demo.id}
                            className={cn(
                              fichaBase,
                              'flex flex-col items-center justify-center gap-2 text-center',
                              fichaEstado(industria === demo.id),
                            )}
                          >
                            <span className="text-accent-text">
                              <Icono className="size-6" aria-hidden="true" />
                            </span>
                            <span className="block text-heading-md text-ink">
                              {demo.nombre.replace('SoftRent ', '')}
                            </span>
                          </button>
                        )
                      })}
                      <button
                        type="button"
                        onClick={() => elegirIndustria('otro')}
                        aria-pressed={industria === 'otro'}
                        className={cn(
                          fichaBase,
                          'flex flex-col items-center justify-center gap-2 text-center',
                          fichaEstado(industria === 'otro'),
                        )}
                      >
                        <span className="text-ink-muted">
                          <Question className="size-6" aria-hidden="true" />
                        </span>
                        <span className="block text-heading-md text-ink">
                          {t.otro}
                        </span>
                        <span className="block text-xs leading-relaxed text-ink-muted">
                          {t.otroTexto}
                        </span>
                      </button>
                    </div>
                    {industria === 'otro' && (
                      <Input
                        className="mt-4"
                        label={t.queHace}
                        placeholder={t.ejemplo}
                        value={industriaOtra}
                        onChange={(e) => setIndustriaOtra(e.target.value)}
                      />
                    )}
                    <FieldError id="industria-error" error={errores.industria || undefined} className="mt-2" />
                    <p className="mt-3 text-sm text-ink-muted">
                      {t.prefiere}{' '}
                      <LinkButton to="/demos" variant="link" size="sm">
                        {t.veaDemos}
                      </LinkButton>
                    </p>
                  </Pregunta>

                  <Pregunta
                    titulo={t.resolverPrimero}
                  >
                    <div className="mt-3 grid gap-3 sm:grid-cols-2">
                      {visibles.map((s) => (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => alternarDolor(s.id)}
                          aria-pressed={dolores.includes(s.id)}
                          className={cn(
                            fichaBase,
                            'flex items-center justify-center text-center text-sm leading-relaxed',
                            dolores.includes(s.id)
                              ? 'border-accent bg-accent-soft text-ink ring-1 ring-focus'
                              : 'border-border bg-surface text-ink-muted hover:border-ink-muted/40',
                          )}
                        >
                          {s.dolor}
                        </button>
                      ))}
                    </div>
                    <FieldError id="dolores-error" error={errores.dolores || undefined} className="mt-2" />
                  </Pregunta>

                  <Select
                    label={t.tamanoEquipo}
                    value={datos.tamano}
                    onChange={(e) => cambiarDato('tamano', e)}
                  >
                    {TAMANOS.map((tamano) => (
                      <option key={tamano} value={tamano}>
                        {tamano}
                      </option>
                    ))}
                  </Select>

                  <Pregunta titulo={t.intro}>
                    <div className="mt-3 flex flex-col gap-1.5">
                      <label htmlFor="descripcion-negocio" className={labelStyles}>
                        {t.cuentenos}
                      </label>
                      <div className="relative">
                        <textarea
                          id="descripcion-negocio"
                          ref={descripcionRef}
                          className={cn(
                            controlStyles,
                            'h-auto min-h-24 resize-none overflow-hidden py-2.5 pb-9 leading-6',
                          )}
                          placeholder={t.opcional}
                          rows={3}
                          maxLength={DESCRIPCION_MAX}
                          value={descripcion}
                          onChange={(e) => {
                            setDescripcion(e.target.value)
                            setErrores((prev) => ({ ...prev, descripcion: '' }))
                          }}
                          aria-invalid={errores.descripcion ? true : undefined}
                          aria-describedby={
                            errores.descripcion ? 'descripcion-negocio-error' : undefined
                          }
                        />
                        <span
                          className={cn(
                            'pointer-events-none absolute bottom-2.5 left-3 text-xs tabular-nums',
                            descripcionLargo > 0 && descripcionLargo < DESCRIPCION_MIN
                              ? 'text-danger'
                              : 'text-ink-muted',
                          )}
                        >
                          {descripcionLargo}/{DESCRIPCION_MAX}
                        </span>
                      </div>
                      <FieldError
                        id="descripcion-negocio-error"
                        error={errores.descripcion || undefined}
                      />
                    </div>
                    <p
                      className="mt-3 text-sm text-ink-muted tabular-nums"
                      aria-label={t.completado(completados)}
                    >
                      {t.completadoCorto(completados)}
                    </p>
                    <DragAndDrop
                      compacto
                      textoBoton={t.agregarArchivo}
                      className="mt-3"
                      archivos={archivos}
                      onAgregar={(nuevos) => {
                        agregarArchivos(nuevos)
                        setErrores((prev) => ({ ...prev, descripcion: '' }))
                      }}
                      onQuitar={quitarArchivo}
                    />
                  </Pregunta>

                  <div className="flex flex-wrap items-center gap-3">
                    <Button type="button" size="lg" onClick={continuar}>
                      {t.terminar}
                      <ArrowRight className="size-4" aria-hidden="true" />
                    </Button>
                    <Button type="button" variant="ghost" onClick={() => irA(1)}>
                      <ArrowLeft className="size-4" aria-hidden="true" />
                      {t.atras}
                    </Button>
                  </div>
                </Card>
              )}

              {paso === 3 && enviado && (
                <div
                  role="status"
                  className="flex items-start gap-3 rounded-md border border-success/40 bg-success-soft p-5 text-success transition-colors duration-200 ease-[var(--ease-out)] hover:border-success sm:p-6"
                >
                  <CheckCircle
                    className="mt-0.5 size-6 shrink-0"
                    weight="fill"
                    aria-hidden="true"
                  />
                  <div>
                    <h2 className="text-heading-md text-ink">
                      {t.listoNombre(datos.nombre.trim().split(' ')[0])}
                    </h2>
                    <p className="mt-1 text-sm leading-relaxed text-ink-muted">
                      {t.correoAbierto(canalNombre)}
                    </p>
                  </div>
                </div>
              )}

              {paso === 3 && !enviado && (
                <Card className="flex flex-col gap-5 sm:p-7">
                  <div>
                    <h2 className="text-heading-lg text-ink">
                      {t.revise}
                    </h2>
                    <p className="mt-1 text-sm text-ink-muted">
                      {t.registrado}
                    </p>
                  </div>
                  <dl className="divide-y divide-border rounded-md border border-border text-sm">
                    <Fila etiqueta={b.nombre} valor={datos.nombre} />
                    <Fila etiqueta={b.negocio} valor={datos.negocio} />
                    <Fila etiqueta="WhatsApp" valor={datos.whatsapp} />
                    <Fila
                      etiqueta={t.leEscribimos}
                      valor={datos.canal === 'Correo' && datos.correo.trim() ? `${canalNombre} (${datos.correo.trim()})` : canalNombre}
                    />
                    <Fila etiqueta={b.industria} valor={industriaNombre} />
                    {plan && <Fila etiqueta={b.plan} valor={plan.nombre} />}
                    <div className="gap-4 px-4 py-3 sm:flex sm:justify-between">
                      <dt className="text-ink-muted">{t.suNegocio}</dt>
                      <dd className="mt-2 text-ink sm:mt-0 sm:max-w-[60%] sm:text-right">
                        <span className="block whitespace-pre-wrap break-words">
                          {descripcion.trim() || t.sinTexto}
                        </span>
                        <span className="mt-1 block text-ink-muted">
                          {archivos.length === 0 ? t.sinArchivos : t.archivos(archivos.length)}
                        </span>
                      </dd>
                    </div>
                  </dl>
                  <Checkbox
                    label={t.acepto}
                    checked={consentimiento}
                    onChange={(e) => {
                      setConsentimiento(e.target.checked)
                      setErrores((prev) => ({ ...prev, consentimiento: '' }))
                    }}
                    error={errores.consentimiento || undefined}
                  />
                  <div className="flex flex-wrap items-center gap-3">
                    <Button type="button" size="lg" onClick={enviar}>
                      {t.enviarCorreo}
                    </Button>
                    <Button type="button" variant="ghost" onClick={() => irA(2)}>
                      <ArrowLeft className="size-4" aria-hidden="true" />
                      {t.atras}
                    </Button>
                  </div>
                  <p className="text-xs leading-relaxed text-ink-muted">
                    {t.seAbre}{' '}
                    <Link
                      to="/privacy"
                      className="text-ink underline decoration-border-strong underline-offset-4 transition-colors hover:text-accent-text hover:decoration-accent-text"
                    >
                      {t.privacidad}
                    </Link>
                    ,{' '}
                    <Link
                      to="/terms"
                      className="text-ink underline decoration-border-strong underline-offset-4 transition-colors hover:text-accent-text hover:decoration-accent-text"
                    >
                      {t.terminos}
                    </Link>{' '}
                    {t.y}{' '}
                    <Link
                      to="/refunds"
                      className="text-ink underline decoration-border-strong underline-offset-4 transition-colors hover:text-accent-text hover:decoration-accent-text"
                    >
                      {t.reembolsos}
                    </Link>
                    .
                  </p>
                </Card>
              )}
            </div>
          </div>
        </div>
      </Container>
    </Section>
  )
}

function Fila({ etiqueta, valor }: { etiqueta: string; valor: string }) {
  return (
    <div className="flex justify-between gap-4 px-4 py-3">
      <dt className="text-ink-muted">{etiqueta}</dt>
      <dd className="text-right text-ink">{valor}</dd>
    </div>
  )
}
