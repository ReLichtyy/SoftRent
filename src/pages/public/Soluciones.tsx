import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Link } from '../../i18n/Link'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import {
  ArrowDown,
  ArrowUpRight,
  CalendarCheck,
  Robot,
  ShoppingCart,
  SquaresFour,
  Storefront,
  Wrench,
  type Icon,
} from '@phosphor-icons/react'
import heroBmw from '../../assets/soluciones/vehiculos/hero-bmw-completo-v5.webp'
import heroBmwSm from '../../assets/soluciones/vehiculos/hero-bmw-completo-v5-800.webp'
import heroAston from '../../assets/soluciones/vehiculos/hero-aston-completo-v5.webp'
import heroAstonSm from '../../assets/soluciones/vehiculos/hero-aston-completo-v5-800.webp'
import siluetaAmg from '../../assets/soluciones/vehiculos/agenda-amg-izquierda-ambiente-v4.webp'
import siluetaAmgSm from '../../assets/soluciones/vehiculos/agenda-amg-izquierda-ambiente-v4-800.webp'
import siluetaDbs from '../../assets/soluciones/vehiculos/cobros-dbs-derecha-ambiente-v4.webp'
import siluetaDbsSm from '../../assets/soluciones/vehiculos/cobros-dbs-derecha-ambiente-v4-800.webp'
import siluetaGtr from '../../assets/soluciones/vehiculos/operacion-gtr-izquierda-ambiente-v4.webp'
import siluetaGtrSm from '../../assets/soluciones/vehiculos/operacion-gtr-izquierda-ambiente-v4-800.webp'
import siluetaSupra from '../../assets/soluciones/vehiculos/clientes-supra-perfil-ambiente-v4.webp'
import siluetaSupraSm from '../../assets/soluciones/vehiculos/clientes-supra-perfil-ambiente-v4-800.webp'
import siluetaVantage from '../../assets/soluciones/vehiculos/cierre-ambiente-v4.webp'
import siluetaVantageSm from '../../assets/soluciones/vehiculos/cierre-ambiente-v4-800.webp'
import { Container } from '../../components/layout/Container'
import { LinkButton } from '../../components/ui/LinkButton'
import { SolucionFila } from '../../components/soluciones/SolucionFila'
import * as solucionesEs from '../../content/soluciones'
import * as solucionesEn from '../../content/en/soluciones'
import { useT } from '../../i18n/useLocale'
import type { SolucionArea, SolucionCategoria, SolucionNicho } from '../../content/types'
import '../../styles/home-business.css'
import '../../styles/soluciones.css'

const ordenAreas: SolucionArea[] = ['clientes', 'administracion', 'ventas']

/* Cada carro acompaña el primer texto de su categoría. */
const siluetasFondo: Partial<Record<SolucionCategoria, { src: string; sm: string }>> = {
  scheduling: { src: siluetaAmg, sm: siluetaAmgSm },
  'payments-and-cash': { src: siluetaDbs, sm: siluetaDbsSm },
  'day-to-day': { src: siluetaGtr, sm: siluetaGtrSm },
  'new-customers': { src: siluetaSupra, sm: siluetaSupraSm },
}

type Filtro = 'todos' | SolucionNicho

const iconosNicho: Record<Filtro, Icon> = {
  todos: SquaresFour,
  supermercados: ShoppingCart,
  reservas: CalendarCheck,
  pedidos: Storefront,
  servicios: Wrench,
  chatbot: Robot,
}

const FILTROS: Filtro[] = ['todos', ...(Object.keys(solucionesEs.nichos) as SolucionNicho[])]

function esFiltro(valor: string | null): valor is Filtro {
  return valor !== null && (FILTROS as string[]).includes(valor)
}

function contar(id: Filtro): number {
  const { soluciones } = solucionesEs
  return id === 'todos'
    ? soluciones.length
    : soluciones.filter((s) => s.nichos.includes(id)).length
}

const textos = {
  es: {
    todos: 'Todos',
    heroTitle: <>Lo que haces a mano,<br />resuelto con un mensaje.</>,
    heroText: 'Tú llevas el negocio. SoftRent se encarga de lo que se repite.',
    ver: 'Ver soluciones',
    explorar: 'Explorar demos',
    filtrar: 'Filtrar por tipo de negocio',
    cierre: <>Empieza<br />por una.</>,
    cierreTexto: 'Cuéntanos cuál quieres resolver primero y armamos tu sistema alrededor de ella.',
    comenzar: 'Comenzar',
  },
  en: {
    todos: 'All',
    heroTitle: <>What you do by hand,<br />solved with a message.</>,
    heroText: 'You run the business. SoftRent takes care of what repeats.',
    ver: 'See solutions',
    explorar: 'Explore demos',
    filtrar: 'Filter by type of business',
    cierre: <>Start<br />with one.</>,
    cierreTexto: 'Tell us which one you want to solve first and we’ll build your system around it.',
    comenzar: 'Get started',
  },
}

/** Soluciones: cada una con su título, la escena que la explica y el
 * artefacto de lo que SoftRent deja hecho. Mismo lenguaje visual que
 * el main (base 04), siempre en tema oscuro. Hero con la foto de los autos →
 * filtro por negocio (fijo bajo la barra, en ?nicho) → un capítulo
 * por área con sus categorías, algunas con un carro bajo el primer
 * texto → cierre hacia /comenzar con la última silueta.
 * Todos los carros añaden una superficie y ambiente que se funden
 * con el fondo oscuro mediante máscaras suaves.
 * Cada categoría tiene además su página propia (/solutions/<categoría>,
 * SolucionCategoria.tsx); su título enlaza a ella. */
export function Soluciones() {
  const t = useT(textos)
  const { areas, categorias, nichos, numeroCategoria, solucionesOrdenadas } = useT({ es: solucionesEs, en: solucionesEn })
  const filtros = FILTROS.map((id) => ({ id, etiqueta: id === 'todos' ? t.todos : nichos[id] }))
  const [searchParams, setSearchParams] = useSearchParams()
  const param = searchParams.get('nicho')
  const filtro: Filtro = esFiltro(param) ? param : 'todos'
  const catalogoRef = useRef<HTMLDivElement>(null)

  /* La barra de filtros fija tapa también la franja de la barra superior
   * solo mientras está pegada; un centinela avisa cuándo. */
  const centinelaRef = useRef<HTMLDivElement>(null)
  const [pegado, setPegado] = useState(false)
  useEffect(() => {
    const centinela = centinelaRef.current
    if (!centinela) return
    const observador = new IntersectionObserver(
      ([entrada]) => setPegado(!entrada.isIntersecting && entrada.boundingClientRect.top < 73),
      { rootMargin: '-73px 0px 0px 0px' },
    )
    observador.observe(centinela)
    return () => observador.disconnect()
  }, [])

  const visibles =
    filtro === 'todos'
      ? solucionesOrdenadas
      : solucionesOrdenadas.filter((s) => s.nichos.includes(filtro))
  const grupos = ordenAreas
    .map((area) => ({
      area,
      items: visibles.filter((s) => s.area === area),
    }))
    .filter((g) => g.items.length > 0)

  const elegir = (id: Filtro) => {
    setSearchParams(id === 'todos' ? {} : { nicho: id }, {
      replace: true,
      preventScrollReset: true,
    })
    /* Si el filtro se cambia más abajo, vuelve al inicio del catálogo
     * para que el contenido nuevo no aparezca a mitad de una fila. */
    const catalogo = catalogoRef.current
    if (catalogo && catalogo.getBoundingClientRect().top < 0) {
      catalogo.scrollIntoView({ behavior: 'smooth' })
    }
  }

  /* Al cambiar el filtro las filas cambian de altura y de orden:
   * recalcular disparadores. No al montar: refresh() devuelve el scroll
   * a donde estaba y anularía el salto de la ruta. */
  const montado = useRef(false)
  useEffect(() => {
    if (montado.current) ScrollTrigger.refresh()
    montado.current = true
  }, [filtro])


  return (
    /* data-theme: los artefactos usan los tokens del sitio y esta página
     * es oscura aunque el visitante tenga el tema claro. */
    <div className="home-business sol" data-theme="dark">
      <section className="sol-hero" aria-labelledby="soluciones-title">
        <Container className="hb-wrap sol-hero-copy">
          <h1 id="soluciones-title">{t.heroTitle}</h1>
          <p>{t.heroText}</p>
          <div className="hb-actions">
            <a className="hb-button hb-primary" href="#catalogo">
              {t.ver} <ArrowDown size={16} aria-hidden="true" />
            </a>
            <LinkButton to="/demos" variant="secondary" className="hb-button">{t.explorar}</LinkButton>
          </div>
        </Container>
        <div className="sol-hero-cars" aria-hidden="true">
          <img className="sol-hero-image sol-hero-image-left" src={heroBmw} srcSet={`${heroBmwSm} 800w, ${heroBmw} 1672w`} sizes="100vw" alt="" width={1672} height={940} />
          <img className="sol-hero-image sol-hero-image-right" src={heroAston} srcSet={`${heroAstonSm} 800w, ${heroAston} 1672w`} sizes="100vw" alt="" width={1672} height={941} />
        </div>
      </section>

      {/* El filtro queda fijo bajo la barra mientras dure el catálogo. */}
      <div ref={catalogoRef} id="catalogo" className="sol-catalog">
        <div ref={centinelaRef} aria-hidden="true" />
        <div className="sol-filter" data-pegado={pegado || undefined}>
          <Container className="hb-wrap sol-filter-row">
            <div role="group" aria-label={t.filtrar} className="sol-chips">
              {filtros.map((f) => {
                const IconoNicho = iconosNicho[f.id]
                return (
                  <button
                    key={f.id}
                    type="button"
                    aria-pressed={filtro === f.id}
                    onClick={() => elegir(f.id)}
                    className="sol-chip"
                  >
                    <IconoNicho size={15} aria-hidden="true" />
                    {f.etiqueta}
                    <span className="sol-chip-count">{contar(f.id)}</span>
                  </button>
                )
              })}
            </div>
          </Container>
        </div>

        {grupos.map((g) => {
          const cats = categorias
            .filter((c) => c.area === g.area)
            .map((c) => ({ ...c, items: g.items.filter((s) => s.categoria === c.id) }))
            .filter((c) => c.items.length > 0)
          return (
            <section key={g.area} className="sol-area" aria-labelledby={`area-${g.area}`}>
              <Container className="hb-wrap">
                <h2 id={`area-${g.area}`} className="sol-area-title">{areas[g.area]}</h2>
                {cats.map((c) => {
                  return (
                    <section key={c.id} id={c.id} className="sol-cat" aria-labelledby={`cat-${c.id}`}>
                      <header className="sol-cat-head">
                        <span className="sol-cat-num" aria-hidden="true">
                          {String(numeroCategoria.get(c.id) ?? 0).padStart(2, '0')}
                        </span>
                        <h3 id={`cat-${c.id}`}>
                          <Link to={`/solutions/${c.id}`} className="transition-colors hover:text-[#ff5a5f]">
                            {c.titulo}
                          </Link>
                        </h3>
                      </header>
                      {c.items.map((item, index) => (
                        <SolucionFila key={item.id} item={item} imagen={index === 0 ? siluetasFondo[c.id] : undefined} />
                      ))}
                    </section>
                  )
                })}
              </Container>
            </section>
          )
        })}
      </div>

      <section className="sol-band sol-closing" aria-labelledby="soluciones-closing-title">
        <img
          className="sol-silueta"
          src={siluetaVantage}
          srcSet={`${siluetaVantageSm} 800w, ${siluetaVantage} 1672w`}
          sizes="100vw"
          alt=""
          width={1672}
          height={941}
          loading="lazy"
          decoding="async"
        />
        <Container className="hb-wrap">
          <div className="sol-band-copy">
            <h2 id="soluciones-closing-title">{t.cierre}</h2>
            <p>{t.cierreTexto}</p>
          <div className="hb-actions">
            <LinkButton to="/get-started" className="hb-button hb-primary">
              {t.comenzar} <ArrowUpRight size={16} aria-hidden="true" />
            </LinkButton>
            <LinkButton to="/demos" variant="secondary" className="hb-button">{t.explorar}</LinkButton>
          </div>
          </div>
        </Container>
      </section>
    </div>
  )
}
