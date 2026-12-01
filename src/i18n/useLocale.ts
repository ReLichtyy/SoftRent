import { useLocation } from 'react-router-dom'
import { INTL_LOCALE, localeOf, localize, type Locale } from './locale'

/** Idioma de la ruta actual (/en/... → 'en'). Sirve igual en el
 * prerender y en el navegador: sale de la URL, no de un estado. */
export function useLocale(): Locale {
  return localeOf(useLocation().pathname)
}

/** Textos de un componente en los dos idiomas: devuelve los del actual. */
export function useT<A, B = A>(textos: { es: A; en: B }): A | B {
  return textos[useLocale()]
}

/** Función que lleva una ruta interna al idioma actual. */
export function useLocalize(): (path: string) => string {
  const locale = useLocale()
  return (path) => localize(path, locale)
}

/** Locale de Intl (es-CR / en-US) para números y fechas. */
export function useIntlLocale(): string {
  return INTL_LOCALE[useLocale()]
}
