import {
  Clock,
  CreditCard,
  EnvelopeSimple,
  Lifebuoy,
  MapPin,
  Phone,
  WhatsappLogo,
} from '@phosphor-icons/react'
import { Container } from '../../components/layout/Container'
import { Section } from '../../components/layout/Section'
import { Card } from '../../components/ui/Card'
import { LinkButton } from '../../components/ui/LinkButton'
import * as contactoEs from '../../content/contacto'
import * as contactoEn from '../../content/en/contacto'
import { useT } from '../../i18n/useLocale'
import { PageIntro } from '../shared'

const textos = {
  es: {
    title: 'Contacto y soporte',
    description: 'Canales directos de ventas, soporte técnico, facturación y atención al cliente de SoftRent.',
    ventas: 'Ventas y propuestas',
    ventasTexto: 'Para solicitar un diagnóstico, cotizar un plan o consultar sobre implementaciones a la medida.',
    soporte: 'Soporte, facturación y reembolsos',
    soporteTexto: 'Atención a clientes activos, cambios de plan, cancelaciones, reembolsos y consultas sobre facturas o cobros.',
    whatsapp: 'WhatsApp directo',
    whatsappTexto: 'Atención directa por mensajería dentro de nuestro horario comercial.',
    telefono: 'Teléfono de soporte',
    telefonoTexto: 'Línea telefónica de atención a clientes durante el horario comercial.',
    info: 'Información del negocio',
    titular: 'Titular y ubicación',
    horario: 'Horario y respuesta',
    respuesta: 'Respuesta',
    metodos: 'Métodos de pago aceptados',
    monedas: '(monedas: CRC y USD)',
    propuesta: '¿Quiere una propuesta para su negocio?',
    propuestaTexto: 'Complete el diagnóstico breve y le enviamos el alcance, tiempo de entrega y precio exacto en menos de un día hábil.',
    diagnostico: 'Iniciar diagnóstico',
    reembolsos: 'Política de reembolsos',
    terminos: 'Términos del servicio',
    privacidad: 'Política de privacidad',
  },
  en: {
    title: 'Contact and support',
    description: 'Direct sales, technical support, billing and customer service channels for SoftRent.',
    ventas: 'Sales and proposals',
    ventasTexto: 'To request a discovery call, get a quote for a plan or ask about custom implementations.',
    soporte: 'Support, billing and refunds',
    soporteTexto: 'Help for active customers, plan changes, cancellations, refunds and questions about invoices or charges.',
    whatsapp: 'WhatsApp',
    whatsappTexto: 'Direct messaging support during our business hours.',
    telefono: 'Support phone',
    telefonoTexto: 'Customer support phone line during business hours.',
    info: 'Business information',
    titular: 'Owner and location',
    horario: 'Hours and response time',
    respuesta: 'Response',
    metodos: 'Accepted payment methods',
    monedas: '(currencies: CRC and USD)',
    propuesta: 'Want a proposal for your business?',
    propuestaTexto: 'Fill out the short discovery form and we’ll send you the scope, delivery time and exact price in less than one business day.',
    diagnostico: 'Start discovery',
    reembolsos: 'Refund policy',
    terminos: 'Terms of service',
    privacidad: 'Privacy policy',
  },
}

export function Contacto() {
  const t = useT(textos)
  const { contacto, titularidadLegal } = useT({ es: contactoEs, en: contactoEn })
  return (
    <Section className="py-16 sm:py-24">
      <Container className="max-w-3xl space-y-10">
        <PageIntro
          title={t.title}
          description={t.description}
        />

        <div className="grid gap-5 md:grid-cols-2">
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
              className="mt-auto text-sm font-medium text-ink underline underline-offset-4 hover:text-accent-text"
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
              className="mt-auto text-sm font-medium text-ink underline underline-offset-4 hover:text-accent-text"
            >
              {contacto.correoSoporte}
            </a>
          </Card>

          {contacto.whatsapp && (
            <Card className="flex flex-col gap-3">
              <span className="text-accent-text">
                <WhatsappLogo className="h-6 w-6" aria-hidden="true" />
              </span>
              <h2 className="text-heading-md text-ink">{t.whatsapp}</h2>
              <p className="text-sm leading-relaxed text-ink-muted">
                {t.whatsappTexto}
              </p>
              <a
                href={`https://wa.me/${contacto.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-auto text-sm font-medium text-ink underline underline-offset-4 hover:text-accent-text"
              >
                {contacto.telefono || `+${contacto.whatsapp}`}
              </a>
            </Card>
          )}

          {contacto.telefono && !contacto.whatsapp && (
            <Card className="flex flex-col gap-3">
              <span className="text-accent-text">
                <Phone className="h-6 w-6" aria-hidden="true" />
              </span>
              <h2 className="text-heading-md text-ink">{t.telefono}</h2>
              <p className="text-sm leading-relaxed text-ink-muted">
                {t.telefonoTexto}
              </p>
              <a
                href={`tel:${contacto.telefono.replace(/\s+/g, '')}`}
                className="mt-auto text-sm font-medium text-ink underline underline-offset-4 hover:text-accent-text"
              >
                {contacto.telefono}
              </a>
            </Card>
          )}
        </div>

        <Card className="space-y-4">
          <h2 className="text-heading-md text-ink">{t.info}</h2>
          <dl className="divide-y divide-border text-sm">
            <div className="flex flex-col gap-1 py-3 sm:flex-row sm:justify-between sm:gap-4">
              <dt className="flex items-center gap-2 text-ink-muted">
                <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
                {t.titular}
              </dt>
              <dd className="text-ink sm:text-right">
                {titularidadLegal()}
                {contacto.identificacionLegal ? ` · ${contacto.identificacionLegal}` : ''}
                {' · '}
                {contacto.direccionFisica || contacto.ubicacionGeneral}
              </dd>
            </div>
            <div className="flex flex-col gap-1 py-3 sm:flex-row sm:justify-between sm:gap-4">
              <dt className="flex items-center gap-2 text-ink-muted">
                <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
                {t.horario}
              </dt>
              <dd className="text-ink sm:text-right">
                {contacto.horarioAtencion}. {t.respuesta}: {contacto.tiempoRespuesta}.
              </dd>
            </div>
            <div className="flex flex-col gap-1 py-3 sm:flex-row sm:justify-between sm:gap-4">
              <dt className="flex items-center gap-2 text-ink-muted">
                <CreditCard className="h-4 w-4 shrink-0" aria-hidden="true" />
                {t.metodos}
              </dt>
              <dd className="text-ink sm:text-right">
                {contacto.metodosPago.join(', ')} {t.monedas}
              </dd>
            </div>
          </dl>
        </Card>

        <Card className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-heading-md text-ink">{t.propuesta}</h2>
            <p className="mt-1 text-sm text-ink-muted">
              {t.propuestaTexto}
            </p>
          </div>
          <LinkButton to="/get-started" className="shrink-0">
            {t.diagnostico}
          </LinkButton>
        </Card>

        <div className="flex flex-wrap gap-3">
          <LinkButton to="/refunds" variant="secondary" size="sm">
            {t.reembolsos}
          </LinkButton>
          <LinkButton to="/terms" variant="secondary" size="sm">
            {t.terminos}
          </LinkButton>
          <LinkButton to="/privacy" variant="secondary" size="sm">
            {t.privacidad}
          </LinkButton>
        </div>
      </Container>
    </Section>
  )
}
