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
import { contacto, titularidadLegal } from '../../content/contacto'
import { PageIntro } from '../shared'

export function Contacto() {
  return (
    <Section className="py-16 sm:py-24">
      <Container className="max-w-3xl space-y-10">
        <PageIntro
          title="Contacto y soporte"
          description="Canales directos de ventas, soporte técnico, facturación y atención al cliente de SoftRent."
        />

        <div className="grid gap-5 md:grid-cols-2">
          <Card className="flex flex-col gap-3">
            <span className="text-accent-text">
              <EnvelopeSimple className="h-6 w-6" aria-hidden="true" />
            </span>
            <h2 className="text-heading-md text-ink">Ventas y propuestas</h2>
            <p className="text-sm leading-relaxed text-ink-muted">
              Para solicitar un diagnóstico, cotizar un plan o consultar sobre implementaciones a
              la medida.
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
            <h2 className="text-heading-md text-ink">Soporte, facturación y reembolsos</h2>
            <p className="text-sm leading-relaxed text-ink-muted">
              Atención a clientes activos, cambios de plan, cancelaciones, reembolsos y consultas
              sobre facturas o cobros.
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
              <h2 className="text-heading-md text-ink">WhatsApp directo</h2>
              <p className="text-sm leading-relaxed text-ink-muted">
                Atención directa por mensajería dentro de nuestro horario comercial.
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
              <h2 className="text-heading-md text-ink">Teléfono de soporte</h2>
              <p className="text-sm leading-relaxed text-ink-muted">
                Línea telefónica de atención a clientes durante el horario comercial.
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
          <h2 className="text-heading-md text-ink">Información del negocio</h2>
          <dl className="divide-y divide-border text-sm">
            <div className="flex flex-col gap-1 py-3 sm:flex-row sm:justify-between sm:gap-4">
              <dt className="flex items-center gap-2 text-ink-muted">
                <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
                Titular y ubicación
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
                Horario y respuesta
              </dt>
              <dd className="text-ink sm:text-right">
                {contacto.horarioAtencion}. Respuesta: {contacto.tiempoRespuesta}.
              </dd>
            </div>
            <div className="flex flex-col gap-1 py-3 sm:flex-row sm:justify-between sm:gap-4">
              <dt className="flex items-center gap-2 text-ink-muted">
                <CreditCard className="h-4 w-4 shrink-0" aria-hidden="true" />
                Métodos de pago aceptados
              </dt>
              <dd className="text-ink sm:text-right">
                {contacto.metodosPago.join(', ')} (monedas: CRC y USD)
              </dd>
            </div>
          </dl>
        </Card>

        <Card className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-heading-md text-ink">¿Quiere una propuesta para su negocio?</h2>
            <p className="mt-1 text-sm text-ink-muted">
              Complete el diagnóstico breve y le enviamos el alcance, tiempo de entrega y precio
              exacto en menos de un día hábil.
            </p>
          </div>
          <LinkButton to="/comenzar" className="shrink-0">
            Iniciar diagnóstico
          </LinkButton>
        </Card>

        <div className="flex flex-wrap gap-3">
          <LinkButton to="/reembolsos" variant="secondary" size="sm">
            Política de reembolsos
          </LinkButton>
          <LinkButton to="/terminos" variant="secondary" size="sm">
            Términos del servicio
          </LinkButton>
          <LinkButton to="/privacidad" variant="secondary" size="sm">
            Política de privacidad
          </LinkButton>
        </div>
      </Container>
    </Section>
  )
}
