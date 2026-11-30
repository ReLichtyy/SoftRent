import { useEffect } from 'react'
import { useLocation, useParams } from 'react-router-dom'
import { Navigate } from '../../i18n/Link'
import { ArrowUpRight } from '@phosphor-icons/react'
import { Container } from '../../components/layout/Container'
import { LinkButton } from '../../components/ui/LinkButton'
import { SolucionFila } from '../../components/soluciones/SolucionFila'
import { areas, categorias, numeroCategoria, soluciones } from '../../content/soluciones'
import { categoriasDetalle } from '../../content/solucionesCategorias'
import { NotFound } from '../NotFound'
import { Migas, PreguntasLista } from '../shared'
import '../../styles/home-business.css'
import '../../styles/soluciones.css'

/** /soluciones/<categoría>: una página por categoría, con su propio
 * título, texto y preguntas (src/content/solucionesCategorias.ts) y sus
 * soluciones en el mismo lenguaje visual de /soluciones.
 *
 * Las URL viejas de una solución suelta (/solutions/<id>) llevan a su
 * categoría con la fila como ancla; en producción eso lo hace un 308 de
 * vercel.json y aquí solo queda para la navegación interna. */
export function SolucionCategoria() {
  const { id } = useParams()
  const { hash } = useLocation()
  const categoria = categorias.find((c) => c.id === id)

  /* Con ancla (#<solución>), baja hasta esa fila al abrir la página. */
  useEffect(() => {
    if (!hash) return
    const destino = document.getElementById(decodeURIComponent(hash.slice(1)))
    const cuadro = requestAnimationFrame(() => destino?.scrollIntoView({ behavior: 'instant' }))
    return () => cancelAnimationFrame(cuadro)
  }, [hash, id])

  if (!categoria) {
    const suelta = soluciones.find((s) => s.id === id)
    if (suelta) return <Navigate to={`/solutions/${suelta.categoria}#${suelta.id}`} replace />
    return <NotFound />
  }

  const detalle = categoriasDetalle[categoria.id]
  const items = soluciones.filter((s) => s.categoria === categoria.id)
  const otras = categorias.filter((c) => c.id !== categoria.id)

  return (
    <div className="home-business sol" data-theme="dark">
      <section className="sol-hero" aria-labelledby="categoria-title">
        <Container className="hb-wrap sol-hero-copy pb-16 sm:pb-20">
          <Migas
            className="mb-8"
            niveles={[{ nombre: 'Soluciones', to: '/solutions' }, { nombre: categoria.titulo }]}
          />
          <p className="text-xs uppercase tracking-[0.2em] text-ink-muted">
            {areas[categoria.area]} · {String(numeroCategoria.get(categoria.id) ?? 0).padStart(2, '0')}
          </p>
          <h1 id="categoria-title" className="mt-4">{detalle.h1}</h1>
          <p className="!max-w-xl">{detalle.intro}</p>
          <div className="hb-actions">
            <LinkButton to="/get-started" className="hb-button hb-primary">
              Comenzar <ArrowUpRight size={16} aria-hidden="true" />
            </LinkButton>
            <LinkButton to="/demos" variant="secondary" className="hb-button">Ver demos</LinkButton>
          </div>
        </Container>
      </section>

      <section className="sol-area" aria-labelledby="categoria-soluciones">
        <Container className="hb-wrap">
          <h2 id="categoria-soluciones" className="sol-area-title">
            {items.length === 1 ? 'La solución' : `${items.length} soluciones`} de {categoria.titulo.toLowerCase()}
          </h2>
          <section className="sol-cat" aria-label={categoria.titulo}>
            {items.map((item) => (
              <SolucionFila key={item.id} item={item} />
            ))}
          </section>
        </Container>
      </section>

      <section className="py-20 sm:py-28" aria-label="Preguntas y otras soluciones">
        <Container className="hb-wrap grid gap-16 lg:grid-cols-[minmax(0,1fr)_320px]">
          <PreguntasLista preguntas={detalle.preguntas} />
          <nav aria-labelledby="otras-categorias">
            <h2 id="otras-categorias" className="text-sm text-ink-muted">Otras soluciones</h2>
            <ul className="mt-4 divide-y divide-border border-y border-border">
              {otras.map((c) => (
                <li key={c.id}>
                  <LinkButton to={`/solutions/${c.id}`} variant="ghost" className="w-full justify-between rounded-none px-0 py-3">
                    {c.titulo} <ArrowUpRight size={14} aria-hidden="true" />
                  </LinkButton>
                </li>
              ))}
            </ul>
          </nav>
        </Container>
      </section>
    </div>
  )
}
