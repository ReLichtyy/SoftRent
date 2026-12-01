import { Container } from '../components/layout/Container'
import { Section } from '../components/layout/Section'
import { LinkButton } from '../components/ui/LinkButton'
import { useT } from '../i18n/useLocale'

const textos = {
  es: { titulo: 'Página no encontrada', texto: 'La dirección no existe o cambió. Regrese al inicio y siga desde ahí.', volver: 'Volver al inicio' },
  en: { titulo: 'Page not found', texto: 'This address doesn’t exist or has changed. Go back to the home page and continue from there.', volver: 'Back to home' },
}

export function NotFound() {
  const t = useT(textos)
  return (
    <Section className="py-24 sm:py-36">
      <Container className="flex max-w-md flex-col items-center text-center">
        <p className="font-display text-display-lg text-accent-text">404</p>
        <h1 className="mt-4 font-display text-display-md text-ink">
          {t.titulo}
        </h1>
        <p className="mt-3 text-base leading-relaxed text-ink-muted">
          {t.texto}
        </p>
        <LinkButton to="/" className="mt-8">
          {t.volver}
        </LinkButton>
      </Container>
    </Section>
  )
}
