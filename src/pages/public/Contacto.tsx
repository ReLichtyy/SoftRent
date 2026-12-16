import {
  ArrowUpRight,
  EnvelopeSimple,
  Lifebuoy,
  Phone,
} from '@phosphor-icons/react'
import { Container } from '../../components/layout/Container'
import { Section } from '../../components/layout/Section'
import { Card } from '../../components/ui/Card'
import { LinkButton } from '../../components/ui/LinkButton'
import * as contactoEs from '../../content/contacto'
import * as contactoEn from '../../content/en/contacto'
import { useT } from '../../i18n/useLocale'
import { cn } from '../../lib/cn'
import { Migas, PageIntro, PolicyLinks, ProviderDetails } from '../shared'

const textos = {
  es: {
    title: 'Contacto y soporte',
    description: 'Canales directos de ventas, soporte técnico, facturación y atención al cliente de SoftRent.',
    ventas: 'Ventas y propuestas',
    ventasTexto: 'Para solicitar un diagnóstico, cotizar un plan o consultar sobre implementaciones a la medida.',
    soporte: 'Soporte, facturación y reembolsos',
    soporteTexto: 'Atención a clientes activos, cambios de plan, cancelaciones, reembolsos y consultas sobre facturas o cobros.',
    correoUnico: 'Ventas, soporte y facturación',
    correoUnicoTexto: 'Propuestas, soporte a clientes activos, cambios de plan, cancelaciones, reembolsos y consultas sobre facturas o cobros.',
    telefono: 'Teléfono de soporte',
    telefonoTexto: 'Línea telefónica de atención a clientes durante el horario comercial.',
    info: 'Información del negocio',
    propuesta: '¿Quiere una propuesta para su negocio?',
    propuestaTexto: 'Complete el diagnóstico breve y le enviamos el alcance, tiempo de entrega y precio exacto en menos de un día hábil.',
    diagnostico: 'Iniciar diagnóstico',
    precios: 'Ver precios',
  },
  en: {
    title: 'Contact and support',
    description: 'Direct sales, technical support, billing and customer service channels for SoftRent.',
    ventas: 'Sales and proposals',
    ventasTexto: 'To request a discovery call, get a quote for a plan or ask about custom implementations.',
    soporte: 'Support, billing and refunds',
    soporteTexto: 'Help for active customers, plan changes, cancellations, refunds and questions about invoices or charges.',
    correoUnico: 'Sales, support and billing',
    correoUnicoTexto: 'Proposals, help for active customers, plan changes, cancellations, refunds and questions about invoices or charges.',
    telefono: 'Support phone',
    telefonoTexto: 'Customer support phone line during business hours.',
    info: 'Business information',
    propuesta: 'Want a proposal for your business?',
    propuestaTexto: 'Fill out the short discovery form and we’ll send you the scope, delivery time and exact price in less than one business day.',
    diagnostico: 'Start discovery',
    precios: 'See pricing',
  },
}

export function Contacto() {
  const t = useT(textos)
  const { contacto } = useT({ es: contactoEs, en: contactoEn })
  const dosCorreos = contacto.correo !== contacto.correoSoporte
  const totalCanales = (dosCorreos ? 2 : 1) + (contacto.telefono ? 1 : 0)

  return (
    <Section className="py-16 sm:py-24">
      <Container className="max-w-4xl space-y-12">
        <div className="space-y-5">
          <Migas niveles={[{ nombre: t.title }]} />
          <PageIntro
            title={t.title}
            description={t.description}
          />
        </div>

        <div className={cn('grid gap-5', totalCanales === 3 ? 'md:grid-cols-3' : 'md:grid-cols-2')}>
          {dosCorreos ? (
            <>
              <Card className="flex flex-col gap-3">
                <span className="text-accent-text">
                  <EnvelopeSimple className="h-6 w-6" aria-hidden="true" />
                </span>
                <h2 className="text-heading-md text-ink">{t.ventas}</h2>
                <p className="text-sm leading-relaxed text-ink-muted">
                  {t.ventasTexto}
                </p>
                <a
                  href={`mailto:${contacto.correo}`}
                  className="mt-auto pt-1 text-sm font-medium text-ink underline decoration-border-strong underline-offset-4 transition-colors hover:text-accent-text hover:decoration-accent-text"
                >
                  {contacto.correo}
                </a>
              </Card>

              <Card className="flex flex-col gap-3">
                <span className="text-accent-text">
                  <Lifebuoy className="h-6 w-6" aria-hidden="true" />
                </span>
                <h2 className="text-heading-md text-ink">{t.soporte}</h2>
                <p className="text-sm leading-relaxed text-ink-muted">
                  {t.soporteTexto}
                </p>
                <a
                  href={`mailto:${contacto.correoSoporte}`}
                  className="mt-auto pt-1 text-sm font-medium text-ink underline decoration-border-strong underline-offset-4 transition-colors hover:text-accent-text hover:decoration-accent-text"
                >
                  {contacto.correoSoporte}
                </a>
              </Card>
            </>
          ) : (
            <Card className="flex flex-col gap-3">
              <span className="text-accent-text">
                <EnvelopeSimple className="h-6 w-6" aria-hidden="true" />
              </span>
              <h2 className="text-heading-md text-ink">{t.correoUnico}</h2>
              <p className="text-sm leading-relaxed text-ink-muted">
                {t.correoUnicoTexto}
              </p>
              <a
                href={`mailto:${contacto.correoSoporte}`}
                className="mt-auto pt-1 text-sm font-medium text-ink underline decoration-border-strong underline-offset-4 transition-colors hover:text-accent-text hover:decoration-accent-text"
              >
                {contacto.correoSoporte}
              </a>
            </Card>
          )}

          {contacto.telefono && (
            <Card className="flex flex-col gap-3">
              <span className="text-accent-text">
                <Phone className="h-6 w-6" aria-hidden="true" />
              </span>
              <h2 className="text-heading-md text-ink">{t.telefono}</h2>
              <p className="text-sm leading-relaxed text-ink-muted">
                {t.telefonoTexto}
              </p>
              <a
                href={`tel:${contacto.telefono.replace(/[^\d+]/g, '')}`}
                className="mt-auto pt-1 text-sm font-medium text-ink underline decoration-border-strong underline-offset-4 transition-colors hover:text-accent-text hover:decoration-accent-text"
              >
                {contacto.telefono}
              </a>
            </Card>
          )}
        </div>

        <ProviderDetails
          title={t.info}
          showResponseTime
          showPaymentMethods
        />

        <Card className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-heading-md text-ink">{t.propuesta}</h2>
            <p className="mt-1 text-sm text-ink-muted">
              {t.propuestaTexto}
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <LinkButton to="/pricing" variant="secondary">
              {t.precios}
            </LinkButton>
            <LinkButton to="/get-started">
              {t.diagnostico} <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </LinkButton>
          </div>
        </Card>

        <PolicyLinks exclude={['contact', 'pricing']} />
      </Container>
    </Section>
  )
}
