import { Link } from '../../i18n/Link'
import { Container } from '../../components/layout/Container'
import { Section } from '../../components/layout/Section'
import * as blogEs from '../../content/blog'
import * as blogEn from '../../content/en/blog'
import { minutosDeLectura } from '../../content/blog'
import { useT } from '../../i18n/useLocale'
import { PageIntro } from '../shared'

/** /blog: las guías, de la más reciente a la más antigua
 * (content/blog.ts). */
const textos = {
  es: {
    title: 'Guías para negocios de servicios',
    description: 'Lo que aprendemos al montar sistemas para pymes de Costa Rica: reservas, cobros, WhatsApp y atención al cliente, explicado sin jerga.',
    lectura: 'min de lectura',
  },
  en: {
    title: 'Guides for service businesses',
    description: 'What we learn building systems for small businesses in Costa Rica: bookings, payments, WhatsApp and customer service, explained without jargon.',
    lectura: 'min read',
  },
}

export function Blog() {
  const t = useT(textos)
  const { articulosOrdenados, fechaLarga } = useT({ es: blogEs, en: blogEn })
  return (
    <Section className="py-16 sm:py-24">
      <Container className="space-y-12 sm:space-y-16">
        <PageIntro
          title={t.title}
          description={t.description}
        />
        <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {articulosOrdenados.map((a) => (
            <li key={a.slug}>
              <article className="h-full">
                <Link
                  to={`/blog/${a.slug}`}
                  className="group flex h-full flex-col gap-3 rounded-md border border-border bg-surface p-6 outline-none transition-colors hover:border-border-strong focus-visible:ring-2 focus-visible:ring-focus"
                >
                  <span className="text-xs font-medium uppercase tracking-[0.14em] text-accent-text">{a.categoria}</span>
                  <h2 className="text-heading-lg text-ink group-hover:text-accent-text">{a.titulo}</h2>
                  <p className="text-sm leading-relaxed text-ink-muted">{a.descripcion}</p>
                  <p className="mt-auto pt-2 text-xs text-ink-muted">
                    <time dateTime={a.publicado}>{fechaLarga(a.publicado)}</time> · {minutosDeLectura(a)} {t.lectura}
                  </p>
                </Link>
              </article>
            </li>
          ))}
        </ul>
      </Container>
    </Section>
  )
}
