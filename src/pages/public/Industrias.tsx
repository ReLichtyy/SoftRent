import type { Icon } from '@phosphor-icons/react'
import { CalendarCheck, ForkKnife, Wrench } from '@phosphor-icons/react'
import { Container } from '../../components/layout/Container'
import { Section } from '../../components/layout/Section'
import { Badge } from '../../components/ui/Badge'
import { Card } from '../../components/ui/Card'
import { PageIntro } from '../shared'
import { LinkButton } from '../../components/ui/LinkButton'
import { Link } from '../../i18n/Link'
import * as demosEs from '../../content/demos'
import * as demosEn from '../../content/en/demos'
import * as industriasEs from '../../content/industrias'
import * as industriasEn from '../../content/en/industrias'
import { useT } from '../../i18n/useLocale'
import type { DemoId } from '../../content/types'

/* Texto de cada tarjeta: content/industrias.ts (la misma fuente de la
 * página de cada industria). Aquí solo el ícono y el estado de la demo. */
const iconos: Record<DemoId, Icon> = {
  citas: CalendarCheck,
  pedidos: ForkKnife,
  servicios: Wrench,
}

const textos = {
  es: {
    title: 'Un sistema para cada tipo de negocio',
    description: 'Negocios con citas, comercios que venden por WhatsApp y servicios técnicos: cada uno con su plantilla lista para ajustar a su negocio.',
    publicada: 'Demo publicada',
    proximamente: 'Demo próximamente',
    ver: (n: string) => `Ver ${n.toLowerCase()} →`,
    noEsta: '¿Su industria no está en la lista?',
    noEstaTexto: 'Trabajamos con cualquier negocio de servicios. Cuéntenos su caso.',
    demos: 'Ver demos',
    comenzar: 'Comenzar',
  },
  en: {
    title: 'A system for every kind of business',
    description: 'Appointment-based businesses, shops that sell on WhatsApp and technical services: each with a template ready to adjust to your business.',
    publicada: 'Demo live',
    proximamente: 'Demo coming soon',
    ver: (n: string) => `See ${n.toLowerCase()} →`,
    noEsta: 'Your industry isn’t on the list?',
    noEstaTexto: 'We work with any service business. Tell us about yours.',
    demos: 'See demos',
    comenzar: 'Get started',
  },
}

export function Industrias() {
  const t = useT(textos)
  const { demoPorId } = useT({ es: demosEs, en: demosEn })
  const { industrias } = useT({ es: industriasEs, en: industriasEn })
  return (
    <Section className="py-16 sm:py-24">
      <Container className="space-y-12 sm:space-y-16">
        <PageIntro
          title={t.title}
          description={t.description}
        />

        <div className="grid gap-5 md:grid-cols-3">
          {industrias.map((industria) => {
            const Icono = iconos[industria.demo]
            const publicada = demoPorId(industria.demo)?.estado === 'publicada'
            return (
              <Link
                key={industria.slug}
                to={`/industries/${industria.slug}`}
                className="group rounded-md outline-none focus-visible:ring-2 focus-visible:ring-focus"
              >
                <Card className="flex h-full flex-col gap-3 transition-colors group-hover:border-border-strong">
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-accent-text">
                      <Icono className="h-6 w-6" aria-hidden="true" />
                    </span>
                    <Badge tone={publicada ? 'success' : 'neutral'} dot>
                      {publicada ? t.publicada : t.proximamente}
                    </Badge>
                  </div>
                  <h2 className="text-heading-lg text-ink group-hover:text-accent-text">{industria.nombre}</h2>
                  <p className="text-sm leading-relaxed text-ink-muted">{industria.descripcion}</p>
                  <p className="text-xs text-ink-muted">{industria.ejemplos}</p>
                  <span className="mt-auto pt-2 text-sm font-medium text-accent-text">{t.ver(industria.nombre)}</span>
                </Card>
              </Link>
            )
          })}
        </div>

        <Card className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-heading-lg text-ink">
              {t.noEsta}
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              {t.noEstaTexto}
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <LinkButton to="/demos" variant="secondary">
              {t.demos}
            </LinkButton>
            <LinkButton to="/get-started">{t.comenzar}</LinkButton>
          </div>
        </Card>
      </Container>
    </Section>
  )
}
