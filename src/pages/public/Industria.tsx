import { useParams } from 'react-router-dom'
import { Link } from '../../i18n/Link'
import { ArrowUpRight, CheckCircle, Sparkle } from '@phosphor-icons/react'
import { Container } from '../../components/layout/Container'
import { Section } from '../../components/layout/Section'
import { Badge } from '../../components/ui/Badge'
import { Card } from '../../components/ui/Card'
import { LinkButton } from '../../components/ui/LinkButton'
import * as demosEs from '../../content/demos'
import * as demosEn from '../../content/en/demos'
import * as industriasEs from '../../content/industrias'
import * as industriasEn from '../../content/en/industrias'
import * as solucionesEs from '../../content/soluciones'
import * as solucionesEn from '../../content/en/soluciones'
import { useT } from '../../i18n/useLocale'
import { NotFound } from '../NotFound'
import { Migas, PreguntasLista } from '../shared'

const textos = {
  es: {
    industrias: 'Industrias',
    para: 'Para',
    comenzar: 'Comenzar',
    demos: 'Ver demos',
    publicada: 'Demo publicada',
    proximamente: 'Demo próximamente',
    ia: 'La IA incluida',
    dia: 'Un día con SoftRent',
    solucionesPara: (n: string) => `Soluciones para ${n.toLowerCase()}`,
    distinto: '¿Su negocio funciona distinto?',
    distintoTexto: 'Cada sistema se ajusta a cómo trabaja usted. Cuéntenos su caso y le armamos la propuesta.',
    precios: 'Ver precios',
  },
  en: {
    industrias: 'Industries',
    para: 'For',
    comenzar: 'Get started',
    demos: 'See demos',
    publicada: 'Demo live',
    proximamente: 'Demo coming soon',
    ia: 'The AI included',
    dia: 'A day with SoftRent',
    solucionesPara: (n: string) => `Solutions for ${n.toLowerCase()}`,
    distinto: 'Does your business work differently?',
    distintoTexto: 'Every system adapts to how you work. Tell us about your business and we’ll put together a proposal.',
    precios: 'See pricing',
  },
}

/** /industrias/<slug>: una página por tipo de negocio. Junta el texto
 * propio (content/industrias.ts), la demo de su paquete (demos.ts) y las
 * soluciones de su nicho (soluciones.ts), cada una con enlace a su
 * categoría. */
export function Industria() {
  const t = useT(textos)
  const { demoPorId } = useT({ es: demosEs, en: demosEn })
  const { industriaPorSlug } = useT({ es: industriasEs, en: industriasEn })
  const { categorias, solucionesOrdenadas } = useT({ es: solucionesEs, en: solucionesEn })
  const tituloCategoria = new Map(categorias.map((c) => [c.id, c.titulo]))
  const { slug } = useParams()
  const industria = industriaPorSlug(slug)
  if (!industria) return <NotFound />

  const demo = demoPorId(industria.demo)
  const relacionadas = solucionesOrdenadas.filter((s) => s.nichos.includes(industria.nicho))

  return (
    <Section className="py-16 sm:py-24">
      <Container className="space-y-16 sm:space-y-24">
        <header className="max-w-3xl">
          <Migas niveles={[{ nombre: t.industrias, to: '/industries' }, { nombre: industria.nombre }]} />
          <p className="mt-8 text-sm text-ink-muted">{t.para} {industria.negocios.join(', ')}.</p>
          <h1 className="mt-3 font-display text-display-sm tracking-tight text-ink sm:text-display-md">
            {industria.h1}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-ink-muted">{industria.intro}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <LinkButton to={demo?.cta ?? '/get-started'}>
              {t.comenzar} <ArrowUpRight size={16} aria-hidden="true" />
            </LinkButton>
            <LinkButton to="/demos" variant="secondary">{t.demos}</LinkButton>
          </div>
        </header>

        {demo && (
          <section aria-labelledby="paquete-titulo" className="grid gap-5 md:grid-cols-2">
            <Card className="flex flex-col gap-4">
              <div className="flex items-center justify-between gap-3">
                <h2 id="paquete-titulo" className="text-heading-lg text-ink">{demo.nombre}</h2>
                <Badge tone={demo.estado === 'publicada' ? 'success' : 'neutral'} dot>
                  {demo.estado === 'publicada' ? t.publicada : t.proximamente}
                </Badge>
              </div>
              <p className="text-sm leading-relaxed text-ink-muted">{demo.resumen}</p>
              <ul className="space-y-2">
                {demo.funciones.map((f) => (
                  <li key={f} className="flex gap-2 text-sm text-ink">
                    <CheckCircle size={18} className="shrink-0 text-accent-text" aria-hidden="true" /> {f}
                  </li>
                ))}
              </ul>
            </Card>
            <Card className="flex flex-col gap-4">
              <h3 className="text-heading-md text-ink">{t.ia}</h3>
              <ul className="space-y-2">
                {demo.iaIncluida.map((f) => (
                  <li key={f} className="flex gap-2 text-sm text-ink">
                    <Sparkle size={18} className="shrink-0 text-accent-text" aria-hidden="true" /> {f}
                  </li>
                ))}
              </ul>
              <p className="mt-auto border-t border-border pt-4 text-sm text-ink-muted">{demo.impacto}</p>
            </Card>
          </section>
        )}

        <section aria-labelledby="dia-titulo" className="max-w-3xl">
          <h2 id="dia-titulo" className="font-display text-display-sm text-ink">{t.dia}</h2>
          <ol className="mt-8 border-l border-border">
            {industria.dia.map((paso) => (
              <li key={paso.momento} className="relative pb-8 pl-6 last:pb-0">
                <span aria-hidden="true" className="absolute -left-[5px] top-1.5 h-2.5 w-2.5 rounded-full bg-accent" />
                <p className="text-xs font-medium uppercase tracking-[0.14em] text-ink-muted">{paso.momento}</p>
                <p className="mt-1 text-base leading-relaxed text-ink">{paso.texto}</p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="soluciones-titulo">
          <h2 id="soluciones-titulo" className="font-display text-display-sm text-ink">
            {t.solucionesPara(industria.nombre)}
          </h2>
          <ul className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {relacionadas.map((s) => (
              <li key={s.id}>
                <Link
                  to={`/solutions/${s.categoria}#${s.id}`}
                  className="group flex h-full flex-col gap-2 rounded-md border border-border bg-surface p-5 transition-colors hover:border-border-strong"
                >
                  <span className="text-xs text-ink-muted">{tituloCategoria.get(s.categoria)}</span>
                  <span className="text-base font-medium text-ink group-hover:text-accent-text">{s.beneficio}</span>
                  <span className="text-sm leading-relaxed text-ink-muted">{s.respuesta}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <PreguntasLista preguntas={industria.preguntas} />

        <Card className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-heading-lg text-ink">{t.distinto}</h2>
            <p className="mt-1 text-sm text-ink-muted">
              {t.distintoTexto}
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <LinkButton to="/pricing" variant="secondary">{t.precios}</LinkButton>
            <LinkButton to={demo?.cta ?? '/get-started'}>{t.comenzar}</LinkButton>
          </div>
        </Card>
      </Container>
    </Section>
  )
}
