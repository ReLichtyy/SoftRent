import type { ReactNode } from 'react'
import { Link } from '../i18n/Link'
import { useLocale } from '../i18n/useLocale'
import type { PreguntaFrecuente } from '../content/types'
import { Badge, type BadgeTone } from '../components/ui/Badge'
import { Card } from '../components/ui/Card'

/** Encabezado común de página: título y una línea de descripción. */
export function PageIntro({
  title,
  description,
  children,
}: {
  title: string
  description: string
  children?: ReactNode
}) {
  return (
    <header className="max-w-2xl">
      <h1 className="font-display text-display-sm tracking-tight text-ink sm:text-display-md">
        {title}
      </h1>
      <p className="mt-3 text-base leading-relaxed text-ink-muted">
        {description}
      </p>
      {children}
    </header>
  )
}

export type StatusItem = {
  title: string
  meta?: string
  badge?: string
  tone?: BadgeTone
}

/** Lista de filas con estado a la derecha.
 * Colapsa a columna completa debajo de sm. */
export function StatusList({ items }: { items: StatusItem[] }) {
  return (
    <Card padded={false}>
      <ul className="divide-y divide-border">
        {items.map((item) => (
          <li
            key={item.title}
            className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:p-5"
          >
            <div className="min-w-0">
              <p className="text-sm font-medium text-ink">{item.title}</p>
              {item.meta && (
                <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">
                  {item.meta}
                </p>
              )}
            </div>
            {item.badge && (
              <Badge tone={item.tone} dot className="w-fit shrink-0">
                {item.badge}
              </Badge>
            )}
          </li>
        ))}
      </ul>
    </Card>
  )
}

/** Migas de pan visibles. Repiten las del JSON-LD (src/seo/site.ts):
 * Google pide que el marcado describa lo que se ve. */
export function Migas({ niveles, className }: { niveles: { nombre: string; to?: string }[]; className?: string }) {
  const en = useLocale() === 'en'
  return (
    <nav aria-label={en ? 'Breadcrumb' : 'Migas de pan'} className={className}>
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-ink-muted">
        {[{ nombre: en ? 'Home' : 'Inicio', to: '/' }, ...niveles].map((n, i, todos) => (
          <li key={n.nombre} className="flex items-center gap-2">
            {n.to && i < todos.length - 1 ? (
              <Link to={n.to} className="transition-colors hover:text-ink">
                {n.nombre}
              </Link>
            ) : (
              <span aria-current="page" className="text-ink">
                {n.nombre}
              </span>
            )}
            {i < todos.length - 1 && <span aria-hidden="true">/</span>}
          </li>
        ))}
      </ol>
    </nav>
  )
}

/** Preguntas frecuentes de una página, en acordeón nativo. Las mismas
 * preguntas van al JSON-LD FAQPage de la página. */
export function PreguntasLista({
  preguntas,
  titulo,
  id = 'preguntas',
}: {
  preguntas: PreguntaFrecuente[]
  titulo?: string
  id?: string
}) {
  const en = useLocale() === 'en'
  titulo ??= en ? 'Frequently asked questions' : 'Preguntas frecuentes'
  return (
    <section id={id} aria-labelledby={`${id}-titulo`} className="max-w-2xl">
      <h2 id={`${id}-titulo`} className="font-display text-display-sm text-ink">
        {titulo}
      </h2>
      <div className="mt-8 divide-y divide-border border-y border-border">
        {preguntas.map((p) => (
          <details key={p.pregunta} className="group py-4">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left text-sm font-medium text-ink outline-none transition-colors hover:text-accent-text focus-visible:ring-2 focus-visible:ring-focus [&::-webkit-details-marker]:hidden">
              {p.pregunta}
              <span aria-hidden="true" className="text-ink-muted transition-transform group-open:rotate-45">+</span>
            </summary>
            <p className="mt-3 text-sm leading-relaxed text-ink-muted">{p.respuesta}</p>
          </details>
        ))}
      </div>
    </section>
  )
}
