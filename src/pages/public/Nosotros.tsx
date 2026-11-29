import type { Icon } from '@phosphor-icons/react'
import {
  ChatCircleText,
  FileText,
  HandCoins,
  Lifebuoy,
  MapPin,
  Rocket,
  ShieldCheck,
} from '@phosphor-icons/react'
import { Container } from '../../components/layout/Container'
import { Section } from '../../components/layout/Section'
import { Card } from '../../components/ui/Card'
import { PageIntro } from '../shared'
import { LinkButton } from '../../components/ui/LinkButton'
import { contacto, titularidadLegal } from '../../content/contacto'

type Block = {
  icon: Icon
  title: string
  text: string
}

const blocks: Block[] = [
  {
    icon: MapPin,
    title: 'Software B2B hecho en Costa Rica',
    text: 'Construimos y operamos sistemas de reservas, atención con IA, pedidos y seguimiento de cobros para pymes de servicios. Le hablamos en su idioma, con horario local y sin letra pequeña.',
  },
  {
    icon: HandCoins,
    title: 'Suscripción clara con implementación guiada',
    text: 'No lo dejamos solo con una herramienta genérica. Diseñamos, configuramos y mantenemos su sistema bajo planes transparentes con alcance acordado por escrito.',
  },
]

const steps: Block[] = [
  {
    icon: ChatCircleText,
    title: 'Diagnóstico',
    text: 'Escuchamos cómo trabaja su negocio hoy y qué tareas conviene automatizar.',
  },
  {
    icon: FileText,
    title: 'Propuesta',
    text: 'Definimos por escrito alcance, precio exacto y plazo de entrega (5 a 15 días hábiles).',
  },
  {
    icon: Rocket,
    title: 'Implementación',
    text: 'Configuramos la plataforma con sus servicios reales y probamos cada recorrido.',
  },
  {
    icon: Lifebuoy,
    title: 'Acompañamiento',
    text: 'Soporte continuo en español, mantenimiento y ajustes conforme crece su negocio.',
  },
]

export function Nosotros() {
  return (
    <Section className="py-16 sm:py-24">
      <Container className="space-y-12 sm:space-y-16">
        <PageIntro
          title="Nosotros"
          description="Desarrollamos software empresarial con IA para pymes de servicios: simple, transparente y construido alrededor de su operación real."
        />

        <div id="quienes-somos" className="grid scroll-mt-24 gap-5 md:grid-cols-2">
          {blocks.map((block) => (
            <Card key={block.title} className="flex flex-col gap-3">
              <span className="text-accent-text">
                <block.icon className="h-6 w-6" aria-hidden="true" />
              </span>
              <h2 className="text-heading-lg text-ink">{block.title}</h2>
              <p className="text-sm leading-relaxed text-ink-muted">
                {block.text}
              </p>
            </Card>
          ))}
        </div>

        <div id="como-trabajamos" className="scroll-mt-24">
          <h2 className="font-display text-display-sm text-ink">Cómo trabajamos</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step) => (
              <Card key={step.title} className="flex flex-col gap-2">
                <span className="text-accent-text">
                  <step.icon className="h-6 w-6" aria-hidden="true" />
                </span>
                <h3 className="text-heading-md text-ink">{step.title}</h3>
                <p className="text-sm leading-relaxed text-ink-muted">
                  {step.text}
                </p>
              </Card>
            ))}
          </div>
        </div>

        <div id="creador" className="scroll-mt-24">
          <h2 className="font-display text-display-sm text-ink">Quién opera SoftRent</h2>
          <Card className="mt-6 grid gap-6 md:grid-cols-2">
            <div className="space-y-3 text-sm leading-relaxed text-ink-muted">
              <div className="flex items-center gap-2 text-ink">
                <ShieldCheck className="h-5 w-5 text-accent-text" aria-hidden="true" />
                <h3 className="text-heading-md">Equipo de ingeniería y operación directa</h3>
              </div>
              <p>
                SoftRent nace en Costa Rica como un estudio de ingeniería de software y
                automatización con IA enfocado en pymes de servicios (barberías, clínicas,
                veterinarias, talleres y comercios locales). No somos un marketplace ni una
                plataforma de alquiler de bienes o vehículos: desarrollamos y operamos software
                B2B de gestión y atención al cliente.
              </p>
              <p>
                Trabajamos directamente con cada dueño de negocio desde el diagnóstico hasta el
                soporte diario, con contratos claros, facturación transparente y respaldo de datos
                bajo la Ley 8968.
              </p>
            </div>
            <dl className="divide-y divide-border text-sm">
              <div className="flex justify-between gap-4 py-2.5">
                <dt className="text-ink-muted">Titular</dt>
                <dd className="text-right text-ink">{titularidadLegal()}</dd>
              </div>
              <div className="flex justify-between gap-4 py-2.5">
                <dt className="text-ink-muted">Ubicación</dt>
                <dd className="text-right text-ink">
                  {contacto.direccionFisica || contacto.ubicacionGeneral}
                </dd>
              </div>
              <div className="flex justify-between gap-4 py-2.5">
                <dt className="text-ink-muted">Ventas</dt>
                <dd className="text-right text-ink">
                  <a href={`mailto:${contacto.correo}`} className="underline underline-offset-4 hover:text-accent-text">
                    {contacto.correo}
                  </a>
                </dd>
              </div>
              <div className="flex justify-between gap-4 py-2.5">
                <dt className="text-ink-muted">Soporte</dt>
                <dd className="text-right text-ink">
                  <a href={`mailto:${contacto.correoSoporte}`} className="underline underline-offset-4 hover:text-accent-text">
                    {contacto.correoSoporte}
                  </a>
                </dd>
              </div>
              <div className="flex justify-between gap-4 py-2.5">
                <dt className="text-ink-muted">Horario</dt>
                <dd className="text-right text-ink">{contacto.horarioAtencion}</dd>
              </div>
            </dl>
          </Card>
        </div>

        <Card className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-xl text-sm leading-relaxed text-ink-muted">
            Revise los planes, monedas, condiciones de facturación y política de reembolsos antes de
            escribirnos.
          </p>
          <div className="flex flex-wrap gap-3">
            <LinkButton to="/precios" variant="secondary" className="shrink-0">
              Ver precios
            </LinkButton>
            <LinkButton to="/contacto" variant="secondary" className="shrink-0">
              Contacto y soporte
            </LinkButton>
          </div>
        </Card>
      </Container>
    </Section>
  )
}
