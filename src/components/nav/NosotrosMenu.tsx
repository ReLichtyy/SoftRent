import { useLocale } from '../../i18n/useLocale'
import { NavMegaLink, NavMegaMenu } from './NavMegaMenu'

/* Cada opción lleva a su sección en /nosotros (ids en la página). */
const opciones = [
  { id: 'quienes-somos', titulo: 'Quiénes somos', en: 'Who we are' },
  { id: 'como-trabajamos', titulo: 'Cómo trabajamos', en: 'How we work' },
  { id: 'creador', titulo: 'Creador', en: 'Founder' },
]

/** "Nosotros" en la barra: menú a pantalla completa con tres
 * opciones repartidas a lo ancho, cada una hacia su sección en /nosotros. */
export function NosotrosMenu() {
  const en = useLocale() === 'en'
  const nombre = en ? 'About' : 'Nosotros'
  return (
    <NavMegaMenu to="/about" label={nombre} titulo={nombre}>
      {(close) => (
        <ul className="grid grid-cols-3 gap-x-6 pt-6 lg:gap-x-10">
          {opciones.map((o, i) => (
            <li key={o.id} className="border-t border-border">
              <NavMegaLink to={`/about#${o.id}`} numero={i + 1} titulo={en ? o.en : o.titulo} onClick={close} />
            </li>
          ))}
        </ul>
      )}
    </NavMegaMenu>
  )
}
