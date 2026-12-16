/* eslint-disable react/only-export-components -- envoltorios del router */
/*
 * Link, NavLink y Navigate que respetan el idioma: una ruta interna
 * escrita como "/pricing" lleva a /en/pricing cuando la página está en
 * inglés. Los componentes del sitio público importan estos en lugar de
 * los de react-router-dom.
 */
import { forwardRef } from 'react'
import {
  Link as RouterLink,
  NavLink as RouterNavLink,
  Navigate as RouterNavigate,
  type LinkProps,
  type NavigateProps,
  type NavLinkProps,
} from 'react-router-dom'
import { useLocalize } from './useLocale'

export const Link = forwardRef<HTMLAnchorElement, LinkProps>(function Link({ to, ...rest }, ref) {
  const localize = useLocalize()
  return <RouterLink ref={ref} to={typeof to === 'string' ? localize(to) : to} {...rest} />
})

export const NavLink = forwardRef<HTMLAnchorElement, NavLinkProps>(function NavLink({ to, ...rest }, ref) {
  const localize = useLocalize()
  return <RouterNavLink ref={ref} to={typeof to === 'string' ? localize(to) : to} {...rest} />
})

export function Navigate({ to, ...rest }: NavigateProps) {
  const localize = useLocalize()
  return <RouterNavigate to={typeof to === 'string' ? localize(to) : to} {...rest} />
}
