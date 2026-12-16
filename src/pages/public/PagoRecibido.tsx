import { EnvelopeSimple, WhatsappLogo } from '@phosphor-icons/react'
import { Container } from '../../components/layout/Container'
import { Section } from '../../components/layout/Section'
import { Button } from '../../components/ui/Button'
import { LinkButton } from '../../components/ui/LinkButton'
import { useT } from '../../i18n/useLocale'
import { customerPortalUrl } from '../../lib/checkout'
import { PageIntro } from '../shared'

/* Se lee una vez al cargar el módulo; sin VITE_STRIPE_PORTAL_URL no hay enlace. */
const portalUrl = customerPortalUrl()

const textos = {
  es: {
    title: 'Pago recibido. ¡Gracias!',
    description: 'Recibimos su pago y su suscripción a SoftRent está en marcha. Esto es lo que sigue.',
    recibo: 'Stripe le envía el recibo del pago a su correo.',
    whatsapp: 'En menos de un día hábil le escribimos por WhatsApp para elegir sus servicios y arrancar.',
    inicio: 'Volver al inicio',
    portal: 'Administrar mi suscripción',
  },
  en: {
    title: 'Payment received. Thank you!',
    description: 'We received your payment and your SoftRent subscription is underway. Here’s what happens next.',
    recibo: 'Stripe emails you the payment receipt.',
    whatsapp: 'Within one business day we’ll message you on WhatsApp to choose your services and get started.',
    inicio: 'Back to home',
    portal: 'Manage my subscription',
  },
}

/** Regreso de Stripe Checkout después de pagar (success_url en
 * src/server/checkout.ts). No consulta la sesión: el webhook confirma el
 * pago y avisa al equipo; esta página solo dice qué sigue. noindex. */
export function PagoRecibido() {
  const t = useT(textos)
  return (
    <Section className="py-16 sm:py-24">
      <Container className="max-w-2xl space-y-8">
        <PageIntro
          title={t.title}
          description={t.description}
        />

        <ul className="space-y-4 text-base leading-relaxed text-ink-muted">
          <li className="flex items-start gap-3">
            <EnvelopeSimple className="mt-1 size-5 shrink-0 text-ink" aria-hidden="true" />
            <span>{t.recibo}</span>
          </li>
          <li className="flex items-start gap-3">
            <WhatsappLogo className="mt-1 size-5 shrink-0 text-ink" aria-hidden="true" />
            <span>{t.whatsapp}</span>
          </li>
        </ul>

        <div className="flex flex-wrap gap-3">
          <LinkButton to="/">{t.inicio}</LinkButton>
          {portalUrl && (
            <Button href={portalUrl} variant="secondary" rel="noreferrer">
              {t.portal}
            </Button>
          )}
        </div>
      </Container>
    </Section>
  )
}
