/*
 * Idiomas del sitio público.
 *
 * El español es el idioma por defecto y vive en la raíz (/pricing); el
 * inglés vive bajo /en (/en/pricing). Las rutas son las mismas en los dos
 * idiomas: solo cambia el prefijo. /app y /admin no llevan prefijo.
 *
 * La detección automática corre en un script en línea de index.html,
 * antes de pintar: si el visitante eligió idioma con el selector
 * (LOCALE_KEY) lo respeta; si no, y su navegador no está en español, lo
 * lleva a /en. Los rastreadores no se redirigen.
 */

export type Locale = 'es' | 'en'

export const LOCALES: readonly Locale[] = ['es', 'en']
export const DEFAULT_LOCALE: Locale = 'es'

/** localStorage: idioma que el visitante eligió con el selector. */
export const LOCALE_KEY = 'softrent-lang'

/** Etiqueta BCP 47 para <html lang> y hreflang. */
export const LOCALE_TAG: Record<Locale, string> = { es: 'es', en: 'en' }

/** og:locale de cada idioma. */
export const OG_LOCALE: Record<Locale, string> = { es: 'es_LA', en: 'en_US' }

/** Formato de números y fechas. */
export const INTL_LOCALE: Record<Locale, string> = { es: 'es-CR', en: 'en-US' }

const PRIVATE = /^\/(app|admin)(\/|$)/

export function localeOf(pathname: string): Locale {
  return pathname === '/en' || pathname.startsWith('/en/') || pathname.startsWith('/en?') || pathname.startsWith('/en#') ? 'en' : 'es'
}

/** Ruta sin prefijo de idioma: /en/pricing → /pricing, /en → /. */
export function basePath(pathname: string): string {
  if (localeOf(pathname) === 'es') return pathname
  const rest = pathname.slice(3)
  return rest === '' ? '/' : rest.startsWith('/') ? rest : `/${rest}`
}

/** Lleva una ruta interna absoluta al idioma pedido. Deja igual las rutas
 * externas, las anclas sueltas y el panel. */
export function localize(path: string, locale: Locale): string {
  if (!path.startsWith('/') || path.startsWith('//') || PRIVATE.test(path)) return path
  const base = basePath(path)
  if (locale === 'es') return base
  if (base === '/') return '/en'
  if (base.startsWith('/?') || base.startsWith('/#')) return `/en${base.slice(1)}`
  return `/en${base}`
}
