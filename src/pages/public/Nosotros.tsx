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
import * as contactoEs from '../../content/contacto'
import * as contactoEn from '../../content/en/contacto'
import { useT } from '../../i18n/useLocale'

type Block = {
  icon: Icon
  title: string
  text: string
}

const textos = {
  es: {
    blocks: [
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
    ] as Block[],
    steps: [
      { icon: ChatCircleText, title: 'Diagnóstico', text: 'Escuchamos cómo trabaja su negocio hoy y qué tareas conviene automatizar.' },
      { icon: FileText, title: 'Propuesta', text: 'Definimos por escrito alcance, precio exacto y plazo de entrega (5 a 15 días hábiles).' },
      { icon: Rocket, title: 'Implementación', text: 'Configuramos la plataforma con sus servicios reales y probamos cada recorrido.' },
      { icon: Lifebuoy, title: 'Acompañamiento', text: 'Soporte continuo en español, mantenimiento y ajustes conforme crece su negocio.' },
    ] as Block[],
    title: 'Nosotros',
    description: 'Desarrollamos software empresarial con IA para pymes de servicios: simple, transparente y construido alrededor de su operación real.',
    comoTrabajamos: 'Cómo trabajamos',
    quienOpera: 'Quién opera SoftRent',
    equipo: 'Equipo de ingeniería y operación directa',
    p1: 'SoftRent nace en Costa Rica como un estudio de ingeniería de software y automatización con IA enfocado en pymes de servicios (barberías, clínicas, veterinarias, talleres y comercios locales). No somos un marketplace ni una plataforma de alquiler de bienes o vehículos: desarrollamos y operamos software B2B de gestión y atención al cliente.',
    p2: 'Trabajamos directamente con cada dueño de negocio desde el diagnóstico hasta el soporte diario, con contratos claros, facturación transparente y respaldo de datos bajo la Ley 8968.',
    titular: 'Titular',
    ubicacion: 'Ubicación',
    ventas: 'Ventas',
    soporte: 'Soporte',
    horario: 'Horario',
    revise: 'Revise los planes, monedas, condiciones de facturación y política de reembolsos antes de escribirnos.',
    precios: 'Ver precios',
    contacto: 'Contacto y soporte',
  },
  en: {
    blocks: [
      {
        icon: MapPin,
        title: 'B2B software made in Costa Rica',
        text: 'We build and run booking, AI customer service, ordering and payment follow-up systems for service SMBs. We speak your language, keep local hours and have no fine print.',
      },
      {
        icon: HandCoins,
        title: 'A clear subscription with guided implementation',
        text: 'We don’t leave you alone with a generic tool. We design, configure and maintain your system under transparent plans with a scope agreed in writing.',
      },
    ] as Block[],
    steps: [
      { icon: ChatCircleText, title: 'Discovery', text: 'We listen to how your business works today and which tasks are worth automating.' },
      { icon: FileText, title: 'Proposal', text: 'We define scope, exact price and delivery time (5 to 15 business days) in writing.' },
      { icon: Rocket, title: 'Implementation', text: 'We configure the platform with your real services and test every flow.' },
      { icon: Lifebuoy, title: 'Ongoing support', text: 'Continuous support in Spanish, maintenance and adjustments as your business grows.' },
    ] as Block[],
    title: 'About us',
    description: 'We build business software with AI for service SMBs: simple, transparent and built around how you really operate.',
    comoTrabajamos: 'How we work',
    quienOpera: 'Who runs SoftRent',
    equipo: 'An engineering team that operates directly',
    p1: 'SoftRent was born in Costa Rica as a software engineering and AI automation studio focused on service SMBs (barbershops, clinics, vet clinics, repair shops and local stores). We are not a marketplace or a goods or vehicle rental platform: we build and operate B2B management and customer service software.',
    p2: 'We work directly with each business owner from discovery to day-to-day support, with clear contracts, transparent billing and data protection under Costa Rica’s Law 8968.',
    titular: 'Owner',
    ubicacion: 'Location',
    ventas: 'Sales',
    soporte: 'Support',
    horario: 'Hours',
    revise: 'Review our plans, currencies, billing terms and refund policy before writing to us.',
    precios: 'See pricing',
    contacto: 'Contact and support',
  },
}

export function Nosotros() {
  const t = useT(textos)
  const { contacto, titularidadLegal } = useT({ es: contactoEs, en: contactoEn })
  const { blocks, steps } = t
  return (
    <Section className="py-16 sm:py-24">
      <Container className="space-y-12 sm:space-y-16">
        <PageIntro
          title={t.title}
          description={t.description}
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
          <h2 className="font-display text-display-sm text-ink">{t.comoTrabajamos}</h2>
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
          <h2 className="font-display text-display-sm text-ink">{t.quienOpera}</h2>
          <Card className="mt-6 grid gap-6 md:grid-cols-2">
            <div className="space-y-3 text-sm leading-relaxed text-ink-muted">
              <div className="flex items-center gap-2 text-ink">
                <ShieldCheck className="h-5 w-5 text-accent-text" aria-hidden="true" />
                <h3 className="text-heading-md">{t.equipo}</h3>
              </div>
              <p>{t.p1}</p>
              <p>{t.p2}</p>
            </div>
            <dl className="divide-y divide-border text-sm">
              <div className="flex justify-between gap-4 py-2.5">
                <dt className="text-ink-muted">{t.titular}</dt>
                <dd className="text-right text-ink">{titularidadLegal()}</dd>
              </div>
              <div className="flex justify-between gap-4 py-2.5">
                <dt className="text-ink-muted">{t.ubicacion}</dt>
                <dd className="text-right text-ink">
                  {contacto.direccionFisica || contacto.ubicacionGeneral}
                </dd>
              </div>
              <div className="flex justify-between gap-4 py-2.5">
                <dt className="text-ink-muted">{t.ventas}</dt>
                <dd className="text-right text-ink">
                  <a href={`mailto:${contacto.correo}`} className="underline underline-offset-4 hover:text-accent-text">
                    {contacto.correo}
                  </a>
                </dd>
              </div>
              <div className="flex justify-between gap-4 py-2.5">
                <dt className="text-ink-muted">{t.soporte}</dt>
                <dd className="text-right text-ink">
                  <a href={`mailto:${contacto.correoSoporte}`} className="underline underline-offset-4 hover:text-accent-text">
                    {contacto.correoSoporte}
                  </a>
                </dd>
              </div>
              <div className="flex justify-between gap-4 py-2.5">
                <dt className="text-ink-muted">{t.horario}</dt>
                <dd className="text-right text-ink">{contacto.horarioAtencion}</dd>
              </div>
            </dl>
          </Card>
        </div>

        <Card className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-xl text-sm leading-relaxed text-ink-muted">
            {t.revise}
          </p>
          <div className="flex flex-wrap gap-3">
            <LinkButton to="/pricing" variant="secondary" className="shrink-0">
              {t.precios}
            </LinkButton>
            <LinkButton to="/contact" variant="secondary" className="shrink-0">
              {t.contacto}
            </LinkButton>
          </div>
        </Card>
      </Container>
    </Section>
  )
}
