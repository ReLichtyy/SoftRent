import { Translate } from '@phosphor-icons/react'
import { Link as RouterLink, useLocation } from 'react-router-dom'
import { cn } from '../../lib/cn'
import { localize, LOCALE_KEY, type Locale } from '../../i18n/locale'
import { useLocale } from '../../i18n/useLocale'

const etiqueta: Record<Locale, { corto: string; largo: string; aria: string }> = {
  es: { corto: 'ES', largo: 'Español', aria: 'Ver esta página en español' },
  en: { corto: 'EN', largo: 'English', aria: 'View this page in English' },
}

/** Enlace a la misma página en el otro idioma. Guarda la elección para
 * que la detección automática (index.html) no la vuelva a cambiar. */
export function LanguageSwitch({ className, largo = false }: { className?: string; largo?: boolean }) {
  const actual = useLocale()
  const { pathname, search, hash } = useLocation()
  const otro: Locale = actual === 'es' ? 'en' : 'es'
  const destino = `${localize(pathname, otro)}${search}${hash}`

  return (
    <RouterLink
      to={destino}
      hrefLang={otro}
      lang={otro}
      aria-label={etiqueta[otro].aria}
      onClick={() => {
        try {
          localStorage.setItem(LOCALE_KEY, otro)
        } catch (error) {
          console.warn('No se pudo guardar el idioma elegido.', error)
        }
      }}
      className={cn('inline-flex items-center gap-1.5 text-sm font-medium', className)}
    >
      <Translate className="size-4" aria-hidden="true" />
      {largo ? etiqueta[otro].largo : etiqueta[otro].corto}
    </RouterLink>
  )
}
