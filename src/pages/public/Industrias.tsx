import type { Icon } from '@phosphor-icons/react'
import { CalendarCheck, ForkKnife, Wrench } from '@phosphor-icons/react'
import { Container } from '../../components/layout/Container'
import { Section } from '../../components/layout/Section'
import { Badge } from '../../components/ui/Badge'
import { Card } from '../../components/ui/Card'
import { PageIntro } from '../shared'
import { LinkButton } from '../../components/ui/LinkButton'
import { Link } from '../../i18n/Link'
import { demoPorId } from '../../content/demos'
import { industrias } from '../../content/industrias'
import type { DemoId } from '../../content/types'

/* Texto de cada tarjeta: content/industrias.ts (la misma fuente de la
 * página de cada industria). Aquí solo el ícono y el estado de la demo. */
const iconos: Record<DemoId, Icon> = {
  citas: CalendarCheck,
  pedidos: ForkKnife,
  servicios: Wrench,
}

export function Industrias() {
  return (
    <Section className="py-16 sm:py-24">
      <Container className="space-y-12 sm:space-y-16">
        <PageIntro
          title="Un sistema para cada tipo de negocio"
          description="Negocios con citas, comercios que venden por WhatsApp y servicios técnicos: cada uno con su plantilla lista para ajustar a su negocio."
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
                      {publicada ? 'Demo publicada' : 'Demo próximamente'}
                    </Badge>
                  </div>
                  <h2 className="text-heading-lg text-ink group-hover:text-accent-text">{industria.nombre}</h2>
                  <p className="text-sm leading-relaxed text-ink-muted">{industria.descripcion}</p>
                  <p className="text-xs text-ink-muted">{industria.ejemplos}</p>
                  <span className="mt-auto pt-2 text-sm font-medium text-accent-text">Ver {industria.nombre.toLowerCase()} →</span>
                </Card>
              </Link>
            )
          })}
        </div>

        <Card className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-heading-lg text-ink">
              ¿Su industria no está en la lista?
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              Trabajamos con cualquier negocio de servicios. Cuéntenos su caso.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <LinkButton to="/demos" variant="secondary">
              Ver demos
            </LinkButton>
            <LinkButton to="/get-started">Comenzar</LinkButton>
          </div>
        </Card>
      </Container>
    </Section>
  )
}
