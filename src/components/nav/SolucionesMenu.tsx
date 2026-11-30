import * as solucionesEs from '../../content/soluciones'
import * as solucionesEn from '../../content/en/soluciones'
import { useLocale } from '../../i18n/useLocale'
import { NavMegaLink, NavMegaMenu } from './NavMegaMenu'

/** "Soluciones" en la barra: aviso que parpadea y menú a pantalla
 * completa con las tres áreas repartidas en columnas. Bajo cada una,
 * sus categorías en vertical (máximo tres), cada una hacia su ruta
 * /soluciones/<categoría>. */
export function SolucionesMenu() {
  const en = useLocale() === 'en'
  const { numeroCategoria, soluciones, solucionesPorArea } = en ? solucionesEn : solucionesEs
  return (
    <NavMegaMenu
      to="/solutions"
      label={en ? 'Solutions' : 'Soluciones'}
      titulo={en ? 'Solutions by category' : 'Soluciones por categoría'}
      aviso
      avisoTexto={`${soluciones.length} ${en ? 'solutions' : 'soluciones'}`}
      pie={en ? 'See all solutions' : 'Ver todas las soluciones'}
    >
      {(close) => (
        <div className="grid grid-cols-3 gap-x-6 pt-6 lg:gap-x-10">
          {solucionesPorArea.map((area) => (
            <section key={area.area} aria-label={area.titulo}>
              <h3 className="border-b border-border pb-3 text-sm text-ink-muted">{area.titulo}</h3>
              <ul>
                {area.categorias.map((c) => (
                  <li key={c.id}>
                    <NavMegaLink
                      to={`/solutions/${c.id}`}
                      numero={numeroCategoria.get(c.id) ?? 0}
                      titulo={c.titulo}
                      onClick={close}
                    />
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </NavMegaMenu>
  )
}
