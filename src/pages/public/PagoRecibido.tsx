import { EnvelopeSimple, WhatsappLogo } from '@phosphor-icons/react'
import { Container } from '../../components/layout/Container'
import { Section } from '../../components/layout/Section'
import { Button } from '../../components/ui/Button'
import { LinkButton } from '../../components/ui/LinkButton'
import { customerPortalUrl } from '../../lib/checkout'
import { PageIntro } from '../shared'

/* Se lee una vez al cargar el módulo; sin VITE_STRIPE_PORTAL_URL no hay enlace. */
const portalUrl = customerPortalUrl()

/** Regreso de Stripe Checkout después de pagar (success_url en
 * src/server/checkout.ts). No consulta la sesión: el webhook confirma el
 * pago y avisa al equipo; esta página solo dice qué sigue. noindex. */
export function PagoRecibido() {
  return (
    <Section className="py-16 sm:py-24">
      <Container className="max-w-2xl space-y-8">
        <PageIntro
          title="Pago recibido. ¡Gracias!"
          description="Recibimos su pago y su suscripción a SoftRent está en marcha. Esto es lo que sigue."
        />

        <ul className="space-y-4 text-base leading-relaxed text-ink-muted">
          <li className="flex items-start gap-3">
            <EnvelopeSimple className="mt-1 size-5 shrink-0 text-ink" aria-hidden="true" />
            <span>Stripe le envía el recibo del pago a su correo.</span>
          </li>
          <li className="flex items-start gap-3">
            <WhatsappLogo className="mt-1 size-5 shrink-0 text-ink" aria-hidden="true" />
            <span>
              En menos de un día hábil le escribimos por WhatsApp para elegir
              sus servicios y arrancar.
            </span>
          </li>
        </ul>

        <div className="flex flex-wrap gap-3">
          <LinkButton to="/">Volver al inicio</LinkButton>
          {portalUrl && (
            <Button href={portalUrl} variant="secondary" rel="noreferrer">
              Administrar mi suscripción
            </Button>
          )}
        </div>
      </Container>
    </Section>
  )
}
