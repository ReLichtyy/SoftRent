import { Link } from '../../i18n/Link'
import {
  CreditCard,
  EnvelopeSimple,
  MapPin,
  Moon,
  Phone,
  ShieldCheck,
  Sun,
  WhatsappLogo,
} from '@phosphor-icons/react'
import { LogoSymbol, LogoWordmark } from '../brand/Logo'
import { Container } from '../layout/Container'
import { useTheme } from '../../lib/useTheme'
import { cn } from '../../lib/cn'
import * as contactoEs from '../../content/contacto'
import * as contactoEn from '../../content/en/contacto'
import { useT } from '../../i18n/useLocale'
import { LanguageSwitch } from '../nav/LanguageSwitch'

// El año se evalúa una sola vez al cargar el módulo,
// no en cada render (función impura).
const year = new Date().getFullYear()

type Columna = {
  titulo: string
  enlaces: { texto: string; href: string; externo?: boolean }[]
}

/* Columnas del footer (sección 3.4.11): soluciones, demos,
 * empresa, legal y contacto directo. */
const textos = {
  es: {
    columnas: [
      {
        titulo: 'Soluciones',
        enlaces: [
          { texto: 'Por dolor', href: '/solutions' },
          { texto: 'Industrias', href: '/industries' },
          { texto: 'Precios', href: '/pricing' },
          { texto: 'Comenzar', href: '/get-started' },
        ],
      },
      {
        titulo: 'Sistemas',
        enlaces: [
          { texto: 'Demos en vivo', href: '/demos' },
          { texto: 'SoftRent Citas', href: '/industries/appointments' },
          { texto: 'SoftRent Pedidos', href: '/industries/orders' },
          { texto: 'SoftRent Servicios', href: '/industries/services' },
        ],
      },
      {
        titulo: 'Empresa',
        enlaces: [
          { texto: 'Nosotros', href: '/about' },
          { texto: 'Contacto y soporte', href: '/contact' },
          { texto: 'Casos y resultados', href: '/case-studies' },
          { texto: 'Blog', href: '/blog' },
        ],
      },
      {
        titulo: 'Legal',
        enlaces: [
          { texto: 'Términos del servicio', href: '/terms' },
          { texto: 'Política de privacidad', href: '/privacy' },
          { texto: 'Reembolsos y cancelaciones', href: '/refunds' },
          { texto: 'Ley 8968', href: '/privacy#ley-8968' },
        ],
      },
    ] satisfies Columna[],
    compactos: [
      ['/solutions', 'Soluciones'],
      ['/pricing', 'Precios'],
      ['/about', 'Nosotros'],
      ['/contact', 'Contacto'],
      ['/privacy', 'Privacidad'],
      ['/terms', 'Términos'],
      ['/refunds', 'Reembolsos'],
    ],
    b2b: 'Software B2B',
    pagos: 'Pagos',
    cifrado: 'Transacciones cifradas HTTPS · Estándar PCI-DSS',
    tema: 'Tema del sitio',
    oscuro: 'Oscuro',
    claro: 'Claro',
    enlacesPie: 'Enlaces del pie de página',
    lemaCorto: 'Software B2B de reservas, atención y cobros con IA',
    lema: 'Software B2B de reservas, atención por WhatsApp y web, cobros y facturación con IA para negocios de servicios.',
    whatsapp: 'WhatsApp directo',
    derechos: 'Todos los derechos reservados.',
  },
  en: {
    columnas: [
      {
        titulo: 'Solutions',
        enlaces: [
          { texto: 'By problem', href: '/solutions' },
          { texto: 'Industries', href: '/industries' },
          { texto: 'Pricing', href: '/pricing' },
          { texto: 'Get started', href: '/get-started' },
        ],
      },
      {
        titulo: 'Systems',
        enlaces: [
          { texto: 'Live demos', href: '/demos' },
          { texto: 'SoftRent Appointments', href: '/industries/appointments' },
          { texto: 'SoftRent Orders', href: '/industries/orders' },
          { texto: 'SoftRent Services', href: '/industries/services' },
        ],
      },
      {
        titulo: 'Company',
        enlaces: [
          { texto: 'About us', href: '/about' },
          { texto: 'Contact and support', href: '/contact' },
          { texto: 'Case studies', href: '/case-studies' },
          { texto: 'Blog', href: '/blog' },
        ],
      },
      {
        titulo: 'Legal',
        enlaces: [
          { texto: 'Terms of service', href: '/terms' },
          { texto: 'Privacy policy', href: '/privacy' },
          { texto: 'Refunds and cancellations', href: '/refunds' },
          { texto: 'Law 8968 (data protection)', href: '/privacy#ley-8968' },
        ],
      },
    ] satisfies Columna[],
    compactos: [
      ['/solutions', 'Solutions'],
      ['/pricing', 'Pricing'],
      ['/about', 'About'],
      ['/contact', 'Contact'],
      ['/privacy', 'Privacy'],
      ['/terms', 'Terms'],
      ['/refunds', 'Refunds'],
    ],
    b2b: 'B2B software',
    pagos: 'Payments',
    cifrado: 'Encrypted HTTPS transactions · PCI-DSS standard',
    tema: 'Site theme',
    oscuro: 'Dark',
    claro: 'Light',
    enlacesPie: 'Footer links',
    lemaCorto: 'B2B software for AI-powered bookings, customer service and payments',
    lema: 'B2B software with AI for bookings, WhatsApp and web customer service, payments and invoicing for service businesses.',
    whatsapp: 'WhatsApp',
    derechos: 'All rights reserved.',
  },
}

/** Selector de tema accesible: dos botones con aria-pressed
 * agrupados, sincronizados con el store del tema. */
function SelectorTema() {
  const { theme, setTheme } = useTheme()
  const t = useT(textos)
  const opciones: { id: 'dark' | 'light'; texto: string; Icono: typeof Moon }[] = [
    { id: 'dark', texto: t.oscuro, Icono: Moon },
    { id: 'light', texto: t.claro, Icono: Sun },
  ]
  return (
    <div
      role="group"
      aria-label={t.tema}
      className="inline-flex overflow-hidden rounded-sm border border-ink-inverse/20"
    >
      {opciones.map(({ id, texto, Icono }) => (
        <button
          key={id}
          type="button"
          onClick={() => setTheme(id)}
          aria-pressed={theme === id}
          className={cn(
            'inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-focus',
            theme === id
              ? 'bg-ink-inverse/15 text-ink-inverse'
              : 'text-ink-inverse/60 hover:text-ink-inverse',
          )}
        >
          <Icono className="h-3.5 w-3.5" aria-hidden="true" />
          {texto}
        </button>
      ))}
    </div>
  )
}

export default function Footer({ compact = false }: { compact?: boolean }) {
  const t = useT(textos)
  const { contacto, titularidadLegal } = useT({ es: contactoEs, en: contactoEn })
  const columnas = t.columnas
  /* Franja de confianza y métodos de pago aceptados. */
  const confianza = [
    { icono: MapPin, texto: `${t.b2b} · ${contacto.ubicacionGeneral}` },
    { icono: CreditCard, texto: `${t.pagos}: ${contacto.metodosPago.join(' · ')} (CRC / USD)` },
    { icono: ShieldCheck, texto: t.cifrado },
  ]
  const titular = titularidadLegal()
  const ubicacion = contacto.direccionFisica || contacto.ubicacionGeneral

  if (compact) {
    return (
      <footer className="bg-[#0f0e0d] text-[#aaa39b]">
        <Container className="max-w-[1140px] px-6 sm:px-6 min-[1600px]:max-w-[1240px]">
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-5 border-t border-white/10 py-7 text-xs">
            <Link to="/" className="inline-flex items-center gap-2.5 text-base font-semibold text-[#ded8d0]">
              <LogoSymbol size={23} />SoftRent
            </Link>
            <nav aria-label={t.enlacesPie} className="flex flex-wrap gap-x-5 gap-y-3">
              {t.compactos.map(([to, texto]) => (
                <Link key={to} className="hover:underline underline-offset-4" to={to}>{texto}</Link>
              ))}
              <LanguageSwitch largo className="text-xs hover:underline underline-offset-4" />
            </nav>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-white/10 py-5 text-xs text-[#9c948b]">
            <p>
              © {year} {titular}. {t.lemaCorto} · {ubicacion}
            </p>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <a
                href={`mailto:${contacto.correoSoporte}`}
                className="inline-flex items-center gap-1.5 text-[#c7bfb6] underline-offset-4 hover:text-[#f1eeea] hover:underline"
              >
                <EnvelopeSimple className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {contacto.correoSoporte}
              </a>
              {contacto.whatsapp && (
                <a
                  href={`https://wa.me/${contacto.whatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[#c7bfb6] underline-offset-4 hover:text-[#f1eeea] hover:underline"
                >
                  <WhatsappLogo className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  {contacto.telefono || 'WhatsApp'}
                </a>
              )}
              <span>{contacto.metodosPago.join(' · ')}</span>
            </div>
          </div>
        </Container>
      </footer>
    )
  }

  return (
    <footer className="bg-surface-inverse text-ink-inverse/60">
      <Container className="py-12">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_repeat(4,1fr)]">
          {/* Marca y contacto directo */}
          <div>
            <LogoWordmark width={152} />
            <p className="mt-3 max-w-xs text-sm leading-relaxed">
              {t.lema}
            </p>
            <ul className="mt-5 space-y-2 text-sm">
              <li>
                <a
                  href={`mailto:${contacto.correoSoporte}`}
                  className="inline-flex items-center gap-2 text-ink-inverse/75 underline-offset-4 transition-colors hover:text-ink-inverse hover:underline"
                >
                  <EnvelopeSimple className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {contacto.correoSoporte}
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${contacto.correo}`}
                  className="inline-flex items-center gap-2 text-ink-inverse/75 underline-offset-4 transition-colors hover:text-ink-inverse hover:underline"
                >
                  <EnvelopeSimple className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {contacto.correo}
                </a>
              </li>
              {contacto.whatsapp && (
                <li>
                  <a
                    href={`https://wa.me/${contacto.whatsapp}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-ink-inverse/75 underline-offset-4 transition-colors hover:text-ink-inverse hover:underline"
                  >
                    <WhatsappLogo className="h-4 w-4 shrink-0" aria-hidden="true" />
                    {contacto.telefono || t.whatsapp}
                  </a>
                </li>
              )}
              {contacto.telefono && !contacto.whatsapp && (
                <li>
                  <a
                    href={`tel:${contacto.telefono.replace(/\s+/g, '')}`}
                    className="inline-flex items-center gap-2 text-ink-inverse/75 underline-offset-4 transition-colors hover:text-ink-inverse hover:underline"
                  >
                    <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
                    {contacto.telefono}
                  </a>
                </li>
              )}
            </ul>
            <p className="mt-4 text-xs leading-relaxed text-ink-inverse/55">
              {contacto.horarioAtencion}
            </p>
          </div>

          {columnas.map((col) => (
            <nav key={col.titulo} aria-label={col.titulo}>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-inverse/50">
                {col.titulo}
              </p>
              <ul className="mt-4 space-y-2.5 text-sm">
                {col.enlaces.map((enlace) => (
                  <li key={enlace.texto}>
                    <Link
                      to={enlace.href}
                      className="text-ink-inverse/70 underline-offset-4 transition-colors hover:text-ink-inverse hover:underline"
                    >
                      {enlace.texto}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </Container>

      {/* Franja de confianza y pagos */}
      <div className="border-t border-ink-inverse/15">
        <Container>
          <ul className="grid grid-cols-1 gap-3 py-5 sm:grid-cols-3">
            {confianza.map((item) => (
              <li
                key={item.texto}
                className="flex items-center gap-2.5 text-sm text-ink-inverse/70"
              >
                <item.icono className="h-4 w-4 shrink-0" aria-hidden="true" />
                {item.texto}
              </li>
            ))}
          </ul>
        </Container>
      </div>

      {/* Barra inferior: derechos, entidad y tema */}
      <div className="border-t border-ink-inverse/15">
        <Container className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-ink-inverse/55">
            © {year} {titular}
            {contacto.identificacionLegal ? ` · ${contacto.identificacionLegal}` : ''}
            {' · '}
            {ubicacion}. {t.derechos}
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <LanguageSwitch largo className="text-xs text-ink-inverse/70 hover:text-ink-inverse" />
            <SelectorTema />
          </div>
        </Container>
      </div>
    </footer>
  )
}
