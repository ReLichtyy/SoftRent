import type { ReactNode } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import { ArrowUpRight } from '@phosphor-icons/react'
import { Link } from '../i18n/Link'
import { useLocale, useT } from '../i18n/useLocale'
import type { PreguntaFrecuente } from '../content/types'
import * as contactoEs from '../content/contacto'
import * as contactoEn from '../content/en/contacto'
import { Badge, type BadgeTone } from '../components/ui/Badge'
import { Card } from '../components/ui/Card'
import { Container } from '../components/layout/Container'
import { Section } from '../components/layout/Section'

/** Encabezado común de página: título y una línea de descripción. */
export function PageIntro({
  title,
  description,
  children,
}: {
  title: string
  description: string
  children?: ReactNode
}) {
  return (
    <header className="max-w-2xl">
      <h1 className="font-display text-display-sm tracking-tight text-ink sm:text-display-md">
        {title}
      </h1>
      <p className="mt-3 text-base leading-relaxed text-ink-muted">
        {description}
      </p>
      {children}
    </header>
  )
}

export type StatusItem = {
  title: string
  meta?: string
  badge?: string
  tone?: BadgeTone
}

/** Lista de filas con estado a la derecha.
 * Colapsa a columna completa debajo de sm. */
export function StatusList({ items }: { items: StatusItem[] }) {
  return (
    <Card padded={false}>
      <ul className="divide-y divide-border">
        {items.map((item) => (
          <li
            key={item.title}
            className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:p-5"
          >
            <div className="min-w-0">
              <p className="text-sm font-medium text-ink">{item.title}</p>
              {item.meta && (
                <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">
                  {item.meta}
                </p>
              )}
            </div>
            {item.badge && (
              <Badge tone={item.tone} dot className="w-fit shrink-0">
                {item.badge}
              </Badge>
            )}
          </li>
        ))}
      </ul>
    </Card>
  )
}

/** Migas de pan visibles. Repiten las del JSON-LD (src/seo/site.ts):
 * Google pide que el marcado describa lo que se ve. */
export function Migas({ niveles, className }: { niveles: { nombre: string; to?: string }[]; className?: string }) {
  const en = useLocale() === 'en'
  return (
    <nav aria-label={en ? 'Breadcrumb' : 'Migas de pan'} className={className}>
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-ink-muted">
        {[{ nombre: en ? 'Home' : 'Inicio', to: '/' }, ...niveles].map((n, i, todos) => (
          <li key={n.nombre} className="flex items-center gap-2">
            {n.to && i < todos.length - 1 ? (
              <Link to={n.to} className="transition-colors hover:text-ink">
                {n.nombre}
              </Link>
            ) : (
              <span aria-current="page" className="text-ink">
                {n.nombre}
              </span>
            )}
            {i < todos.length - 1 && <span aria-hidden="true">/</span>}
          </li>
        ))}
      </ol>
    </nav>
  )
}

/** Preguntas frecuentes de una página, en acordeón nativo. Las mismas
 * preguntas van al JSON-LD FAQPage de la página. */
export function PreguntasLista({
  preguntas,
  titulo,
  id = 'preguntas',
}: {
  preguntas: PreguntaFrecuente[]
  titulo?: string
  id?: string
}) {
  const en = useLocale() === 'en'
  titulo ??= en ? 'Frequently asked questions' : 'Preguntas frecuentes'
  return (
    <section id={id} aria-labelledby={`${id}-titulo`} className="max-w-2xl">
      <h2 id={`${id}-titulo`} className="font-display text-display-sm text-ink">
        {titulo}
      </h2>
      <div className="mt-8 divide-y divide-border border-y border-border">
        {preguntas.map((p) => (
          <details key={p.pregunta} className="group py-4">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left text-sm font-medium text-ink outline-none transition-colors hover:text-accent-text focus-visible:ring-2 focus-visible:ring-focus [&::-webkit-details-marker]:hidden">
              {p.pregunta}
              <span aria-hidden="true" className="text-ink-muted transition-transform group-open:rotate-45">+</span>
            </summary>
            <p className="mt-3 text-sm leading-relaxed text-ink-muted">{p.respuesta}</p>
            {p.enlace && (
              <p className="mt-2.5">
                <Link
                  to={p.enlace.to}
                  className="inline-flex items-center gap-1 text-xs font-medium text-ink underline decoration-border-strong underline-offset-4 transition-colors hover:text-accent-text hover:decoration-accent-text"
                >
                  {p.enlace.texto}
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </p>
            )}
          </details>
        ))}
      </div>
    </section>
  )
}

export type PolicyRouteId = 'terms' | 'refunds' | 'privacy' | 'contact' | 'pricing'

type PolicyItem = {
  id: PolicyRouteId
  to: string
  title: string
  description: string
}

const policyLinkData = {
  es: {
    heading: 'Políticas y soporte',
    items: [
      {
        id: 'terms',
        to: '/terms',
        title: 'Términos del servicio',
        description: 'Alcance, plazos de entrega, precios y facturación recurrente.',
      },
      {
        id: 'refunds',
        to: '/refunds',
        title: 'Política de reembolsos y cancelaciones',
        description: 'Garantía de 14 días, planes anuales, implementación y disputas.',
      },
      {
        id: 'privacy',
        to: '/privacy',
        title: 'Política de privacidad',
        description: 'Protección de datos bajo la Ley 8968 y seguridad de pagos.',
      },
      {
        id: 'contact',
        to: '/contact',
        title: 'Contacto y soporte',
        description: 'Canales directos de ventas, soporte técnico y facturación.',
      },
      {
        id: 'pricing',
        to: '/pricing',
        title: 'Planes y precios',
        description: 'Servicios disponibles, monedas y condiciones comerciales.',
      },
    ] satisfies PolicyItem[],
  },
  en: {
    heading: 'Policies and support',
    items: [
      {
        id: 'terms',
        to: '/terms',
        title: 'Terms of service',
        description: 'Scope, delivery timelines, pricing and recurring billing.',
      },
      {
        id: 'refunds',
        to: '/refunds',
        title: 'Refund and cancellation policy',
        description: '14-day guarantee, annual plans, implementation and disputes.',
      },
      {
        id: 'privacy',
        to: '/privacy',
        title: 'Privacy policy',
        description: 'Data protection under Law 8968 and payment security.',
      },
      {
        id: 'contact',
        to: '/contact',
        title: 'Contact and support',
        description: 'Direct sales, technical support and billing channels.',
      },
      {
        id: 'pricing',
        to: '/pricing',
        title: 'Plans and pricing',
        description: 'Available services, currencies and commercial terms.',
      },
    ] satisfies PolicyItem[],
  },
}

/** Lista editorial estandarizada de enlaces a políticas y soporte.
 * Mismo patrón de filas con divisores que BlogArticulo y SolucionCategoria. */
export function PolicyLinks({
  exclude = ['pricing'],
  heading,
  id = 'politicas-relacionadas',
}: {
  exclude?: PolicyRouteId[]
  heading?: string
  id?: string
}) {
  const data = useT(policyLinkData)
  const items = data.items.filter((item) => !exclude.includes(item.id))

  return (
    <nav aria-labelledby={id}>
      <h2 id={id} className="text-xs font-medium uppercase tracking-[0.14em] text-ink-muted">
        {heading ?? data.heading}
      </h2>
      <ul className="mt-4 divide-y divide-border border-y border-border">
        {items.map((item) => (
          <li key={item.id}>
            <Link
              to={item.to}
              className="group flex items-center justify-between gap-4 py-4 outline-none transition-colors focus-visible:ring-2 focus-visible:ring-focus"
            >
              <span className="min-w-0">
                <span className="block text-sm font-medium text-ink transition-colors group-hover:text-accent-text">
                  {item.title}
                </span>
                <span className="mt-0.5 block text-xs leading-relaxed text-ink-muted">
                  {item.description}
                </span>
              </span>
              <ArrowUpRight
                className="h-4 w-4 shrink-0 text-ink-muted transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent-text"
                aria-hidden="true"
              />
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}

const providerText = {
  es: {
    defaultTitle: 'Datos del proveedor',
    titular: 'Titular',
    identificacion: 'Registro legal',
    direccion: 'Ubicación',
    soporte: 'Soporte y facturación',
    ventas: 'Ventas',
    telefono: 'Teléfono',
    whatsapp: 'WhatsApp',
    horario: 'Horario de atención',
    respuesta: 'Tiempo de respuesta',
    metodos: 'Métodos de pago',
    monedas: '(CRC y USD)',
  },
  en: {
    defaultTitle: 'Provider details',
    titular: 'Entity',
    identificacion: 'Legal registration',
    direccion: 'Location',
    soporte: 'Support and billing',
    ventas: 'Sales',
    telefono: 'Phone',
    whatsapp: 'WhatsApp',
    horario: 'Business hours',
    respuesta: 'Response time',
    metodos: 'Payment methods',
    monedas: '(CRC and USD)',
  },
}

/** Ficha estandarizada de entidad, dirección y canales de contacto.
 * Fuente única para las páginas legales, /contact y /about. */
export function ProviderDetails({
  title,
  bare = false,
  showSales = true,
  showPhone = true,
  showResponseTime = false,
  showPaymentMethods = false,
}: {
  title?: string
  bare?: boolean
  showSales?: boolean
  showPhone?: boolean
  showResponseTime?: boolean
  showPaymentMethods?: boolean
}) {
  const t = useT(providerText)
  const { contacto, titularidadLegal } = useT({ es: contactoEs, en: contactoEn })
  const address = contacto.direccionFisica || contacto.ubicacionGeneral

  const list = (
    <dl className="divide-y divide-border text-sm">
      <div className="flex flex-col gap-1 py-2.5 sm:flex-row sm:justify-between sm:gap-4">
        <dt className="text-ink-muted">{t.titular}</dt>
        <dd className="text-ink sm:text-right">{titularidadLegal()}</dd>
      </div>
      {contacto.identificacionLegal && (
        <div className="flex flex-col gap-1 py-2.5 sm:flex-row sm:justify-between sm:gap-4">
          <dt className="text-ink-muted">{t.identificacion}</dt>
          <dd className="text-ink sm:text-right">{contacto.identificacionLegal}</dd>
        </div>
      )}
      <div className="flex flex-col gap-1 py-2.5 sm:flex-row sm:justify-between sm:gap-4">
        <dt className="text-ink-muted">{t.direccion}</dt>
        <dd className="text-ink sm:text-right">{address}</dd>
      </div>
      <div className="flex flex-col gap-1 py-2.5 sm:flex-row sm:justify-between sm:gap-4">
        <dt className="text-ink-muted">{t.soporte}</dt>
        <dd className="text-ink sm:text-right">
          <a
            href={`mailto:${contacto.correoSoporte}`}
            className="underline decoration-border-strong underline-offset-4 transition-colors hover:text-accent-text hover:decoration-accent-text"
          >
            {contacto.correoSoporte}
          </a>
        </dd>
      </div>
      {showSales && (
        <div className="flex flex-col gap-1 py-2.5 sm:flex-row sm:justify-between sm:gap-4">
          <dt className="text-ink-muted">{t.ventas}</dt>
          <dd className="text-ink sm:text-right">
            <a
              href={`mailto:${contacto.correo}`}
              className="underline decoration-border-strong underline-offset-4 transition-colors hover:text-accent-text hover:decoration-accent-text"
            >
              {contacto.correo}
            </a>
          </dd>
        </div>
      )}
      {showPhone && contacto.telefono && (
        <div className="flex flex-col gap-1 py-2.5 sm:flex-row sm:justify-between sm:gap-4">
          <dt className="text-ink-muted">{t.telefono}</dt>
          <dd className="text-ink sm:text-right">
            <a
              href={`tel:${contacto.telefono.replace(/[^\d+]/g, '')}`}
              className="underline decoration-border-strong underline-offset-4 transition-colors hover:text-accent-text hover:decoration-accent-text"
            >
              {contacto.telefono}
            </a>
          </dd>
        </div>
      )}
      {showPhone && contacto.whatsapp && (
        <div className="flex flex-col gap-1 py-2.5 sm:flex-row sm:justify-between sm:gap-4">
          <dt className="text-ink-muted">{t.whatsapp}</dt>
          <dd className="text-ink sm:text-right">
            <a
              href={`https://wa.me/${contacto.whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-border-strong underline-offset-4 transition-colors hover:text-accent-text hover:decoration-accent-text"
            >
              {contacto.whatsappLegible || `+${contacto.whatsapp}`}
            </a>
          </dd>
        </div>
      )}
      <div className="flex flex-col gap-1 py-2.5 sm:flex-row sm:justify-between sm:gap-4">
        <dt className="text-ink-muted">{t.horario}</dt>
        <dd className="text-ink sm:text-right">{contacto.horarioAtencion}</dd>
      </div>
      {showResponseTime && (
        <div className="flex flex-col gap-1 py-2.5 sm:flex-row sm:justify-between sm:gap-4">
          <dt className="text-ink-muted">{t.respuesta}</dt>
          <dd className="text-ink sm:text-right">{contacto.tiempoRespuesta}</dd>
        </div>
      )}
      {showPaymentMethods && (
        <div className="flex flex-col gap-1 py-2.5 sm:flex-row sm:justify-between sm:gap-4">
          <dt className="text-ink-muted">{t.metodos}</dt>
          <dd className="text-ink sm:text-right">
            {contacto.metodosPago.join(' · ')} {t.monedas}
          </dd>
        </div>
      )}
    </dl>
  )

  if (bare) return list

  return (
    <Card className="space-y-3">
      <h2 className="text-heading-md text-ink">{title ?? t.defaultTitle}</h2>
      {list}
    </Card>
  )
}

/** Marco unificado para páginas legales (/terms, /privacy, /refunds):
 * migas de pan, cabecera, metadatos del titular, contenido, ficha del
 * proveedor y enlaces editoriales a las demás políticas. */
export function LegalDocument({
  current,
  title,
  description,
  updated,
  roleLabel,
  spanishPath,
  providerTitle,
  children,
}: {
  current: 'terms' | 'privacy' | 'refunds'
  title: string
  description: string
  updated: string
  roleLabel: string
  spanishPath: string
  providerTitle?: string
  children: ReactNode
}) {
  const en = useLocale() === 'en'
  const { contacto, titularidadLegal } = useT({ es: contactoEs, en: contactoEn })

  return (
    <Section className="py-16 sm:py-24">
      <Container className="max-w-2xl space-y-10">
        <div className="space-y-5">
          <Migas niveles={[{ nombre: title }]} />
          <PageIntro title={title} description={description} />
          <div className="space-y-2 border-y border-border py-4 text-xs text-ink-muted">
            <p>
              {updated} · {roleLabel}: {titularidadLegal()}
              {contacto.identificacionLegal ? ` · ${contacto.identificacionLegal}` : ''}
            </p>
            {en && (
              <p>
                This English version is provided for convenience. If there is any discrepancy, the{' '}
                <RouterLink
                  to={spanishPath}
                  hrefLang="es"
                  className="text-ink underline decoration-border-strong underline-offset-4 transition-colors hover:text-accent-text hover:decoration-accent-text"
                >
                  Spanish version
                </RouterLink>{' '}
                prevails.
              </p>
            )}
          </div>
        </div>

        <div className="space-y-8 text-sm leading-relaxed text-ink-muted">
          {children}
        </div>

        <ProviderDetails title={providerTitle} />

        <PolicyLinks exclude={[current, 'pricing']} />
      </Container>
    </Section>
  )
}
