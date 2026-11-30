import { Fragment, type ReactNode } from 'react'
import { useParams } from 'react-router-dom'
import { Link } from '../../i18n/Link'
import { ArrowUpRight } from '@phosphor-icons/react'
import { Container } from '../../components/layout/Container'
import { Section } from '../../components/layout/Section'
import { Card } from '../../components/ui/Card'
import { LinkButton } from '../../components/ui/LinkButton'
import {
  articuloPorSlug,
  articulosOrdenados,
  fechaLarga,
  minutosDeLectura,
  type BloqueArticulo,
} from '../../content/blog'
import { NotFound } from '../NotFound'
import { Migas } from '../shared'

/** Texto con enlaces internos escritos [texto](/ruta). */
function conEnlaces(texto: string): ReactNode {
  const partes = texto.split(/(\[[^\]]+\]\(\/[^)]*\))/g)
  return partes.map((parte, i) => {
    const m = parte.match(/^\[([^\]]+)\]\((\/[^)]*)\)$/)
    if (!m) return <Fragment key={i}>{parte}</Fragment>
    return (
      <Link key={i} to={m[2]} className="font-medium text-accent-text underline underline-offset-4 hover:no-underline">
        {m[1]}
      </Link>
    )
  })
}

function Bloque({ bloque }: { bloque: BloqueArticulo }) {
  switch (bloque.tipo) {
    case 'h2':
      return <h2 className="mt-12 font-display text-heading-lg text-ink sm:text-display-sm">{bloque.texto}</h2>
    case 'p':
      return <p className="mt-5 text-base leading-[1.75] text-ink">{conEnlaces(bloque.texto)}</p>
    case 'nota':
      return (
        <aside className="mt-8 border-l-2 border-accent bg-surface-sunken px-5 py-4 text-base leading-relaxed text-ink">
          {conEnlaces(bloque.texto)}
        </aside>
      )
    case 'lista': {
      const Lista = bloque.ordenada ? 'ol' : 'ul'
      return (
        <Lista className={`mt-5 space-y-2 pl-6 text-base leading-[1.7] text-ink ${bloque.ordenada ? 'list-decimal' : 'list-disc'} marker:text-ink-muted`}>
          {bloque.items.map((item) => (
            <li key={item}>{conEnlaces(item)}</li>
          ))}
        </Lista>
      )
    }
  }
}

/** /blog/<slug>: una guía de content/blog.ts. */
export function BlogArticulo() {
  const { slug } = useParams()
  const articulo = articuloPorSlug(slug)
  if (!articulo) return <NotFound />

  const otros = articulosOrdenados.filter((a) => a.slug !== articulo.slug).slice(0, 2)

  return (
    <Section className="py-16 sm:py-24">
      <Container className="max-w-[46rem]">
        <article>
          <header>
            <Migas niveles={[{ nombre: 'Blog', to: '/blog' }, { nombre: articulo.titulo }]} />
            <p className="mt-10 text-xs font-medium uppercase tracking-[0.14em] text-accent-text">{articulo.categoria}</p>
            <h1 className="mt-3 font-display text-display-sm tracking-tight text-ink sm:text-display-md">{articulo.titulo}</h1>
            <p className="mt-4 text-lg leading-relaxed text-ink-muted">{articulo.descripcion}</p>
            <p className="mt-6 border-b border-border pb-6 text-sm text-ink-muted">
              Por el equipo de SoftRent · <time dateTime={articulo.publicado}>{fechaLarga(articulo.publicado)}</time>
              {articulo.actualizado !== articulo.publicado && (
                <> · actualizado el <time dateTime={articulo.actualizado}>{fechaLarga(articulo.actualizado)}</time></>
              )}
              {' · '}{minutosDeLectura(articulo)} min de lectura
            </p>
          </header>
          <div className="pb-4">
            {articulo.cuerpo.map((bloque, i) => (
              <Bloque key={i} bloque={bloque} />
            ))}
          </div>
        </article>

        <Card className="mt-14 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-heading-lg text-ink">¿Lo quiere funcionando en su negocio?</h2>
            <p className="mt-1 text-sm text-ink-muted">Cuéntenos cómo trabaja y le armamos la propuesta, sin compromiso.</p>
          </div>
          <LinkButton to="/get-started" className="shrink-0">
            Comenzar <ArrowUpRight size={16} aria-hidden="true" />
          </LinkButton>
        </Card>

        {otros.length > 0 && (
          <nav aria-labelledby="mas-guias" className="mt-16">
            <h2 id="mas-guias" className="text-sm text-ink-muted">Más guías</h2>
            <ul className="mt-4 divide-y divide-border border-y border-border">
              {otros.map((a) => (
                <li key={a.slug}>
                  <Link to={`/blog/${a.slug}`} className="block py-4 text-base text-ink transition-colors hover:text-accent-text">
                    {a.titulo}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </Container>
    </Section>
  )
}
