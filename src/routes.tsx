import { Navigate, type RouteObject } from 'react-router-dom'
import { PAYMENT_RECEIVED_SEGMENT } from './lib/checkout-routes'
import { PublicLayout } from './pages/_layouts/PublicLayout'
import { Home } from './pages/public/Home'

/* Las pantallas se cargan por ruta (lazy): cada página baja solo su código.
 * El layout público y el Home quedan en el bundle inicial. */

/* Mapa de pantallas (sección 2.6): 23 páginas en tres superficies.
 * Se comparte entre el navegador (main.tsx) y el prerender (entry-server.tsx). */
/* Páginas públicas. Se montan dos veces: en español en la raíz y en
 * inglés bajo /en (src/i18n/locale.ts). Cada montaje necesita sus propios
 * objetos de ruta, porque main.tsx resuelve los lazy sobre ellos.
 * Ruta pública nueva: agregarla también a PUBLIC_PAGES (src/seo/site.ts).
 * Sin eso no se prerenderiza, no tiene título propio ni entra al sitemap. */
const publicChildren = (): RouteObject[] => [
  { index: true, element: <Home /> },
  { path: 'solutions', lazy: () => import('./pages/public/Soluciones').then((m) => ({ Component: m.Soluciones })) },
  /* Una página por categoría; una solución suelta lleva a su categoría. */
  { path: 'solutions/:id', lazy: () => import('./pages/public/SolucionCategoria').then((m) => ({ Component: m.SolucionCategoria })) },
  { path: 'industries', lazy: () => import('./pages/public/Industrias').then((m) => ({ Component: m.Industrias })) },
  { path: 'industries/:slug', lazy: () => import('./pages/public/Industria').then((m) => ({ Component: m.Industria })) },
  { path: 'blog', lazy: () => import('./pages/public/Blog').then((m) => ({ Component: m.Blog })) },
  { path: 'blog/:slug', lazy: () => import('./pages/public/BlogArticulo').then((m) => ({ Component: m.BlogArticulo })) },
  { path: 'pricing', lazy: () => import('./pages/public/Precios').then((m) => ({ Component: m.Precios })) },
  { path: 'get-started', lazy: () => import('./pages/public/Comenzar').then((m) => ({ Component: m.Comenzar })) },
  { path: 'case-studies', lazy: () => import('./pages/public/Casos').then((m) => ({ Component: m.Casos })) },
  { path: 'about', lazy: () => import('./pages/public/Nosotros').then((m) => ({ Component: m.Nosotros })) },
  { path: 'contact', lazy: () => import('./pages/public/Contacto').then((m) => ({ Component: m.Contacto })) },
  { path: 'demos', lazy: () => import('./pages/public/Demos').then((m) => ({ Component: m.Demos })) },
  { path: 'privacy', lazy: () => import('./pages/public/Privacidad').then((m) => ({ Component: m.Privacidad })) },
  { path: 'terms', lazy: () => import('./pages/public/Terminos').then((m) => ({ Component: m.Terminos })) },
  { path: 'refunds', lazy: () => import('./pages/public/Reembolsos').then((m) => ({ Component: m.Reembolsos })) },
  /* Regreso de Stripe Checkout (noindex, fuera del sitemap). */
  { path: PAYMENT_RECEIVED_SEGMENT, lazy: () => import('./pages/public/PagoRecibido').then((m) => ({ Component: m.PagoRecibido })) },
  { path: '*', lazy: () => import('./pages/NotFound').then((m) => ({ Component: m.NotFound })) },
]

export const routes: RouteObject[] = [
  {
    path: '/en',
    element: <PublicLayout />,
    HydrateFallback: () => null,
    children: publicChildren(),
  },
  {
    path: '/',
    element: <PublicLayout />,
    HydrateFallback: () => null,
    children: publicChildren(),
  },
  {
    path: '/app',
    HydrateFallback: () => null,
    lazy: () => import('./pages/_layouts/AppLayout').then((m) => ({ Component: m.AppLayout })),
    children: [
      { index: true, lazy: () => import('./pages/app/Inicio').then((m) => ({ Component: m.AppInicio })) },
      { path: 'inbox', lazy: () => import('./pages/app/Bandeja').then((m) => ({ Component: m.AppBandeja })) },
      { path: 'contacts', lazy: () => import('./pages/app/Contactos').then((m) => ({ Component: m.AppContactos })) },
      { path: 'schedule', lazy: () => import('./pages/app/Agenda').then((m) => ({ Component: m.AppAgenda })) },
      { path: 'payments', lazy: () => import('./pages/app/Cobros').then((m) => ({ Component: m.AppCobros })) },
      { path: 'automations', lazy: () => import('./pages/app/Automatizaciones').then((m) => ({ Component: m.AppAutomatizaciones })) },
      { path: 'assistant', lazy: () => import('./pages/app/Asistente').then((m) => ({ Component: m.AppAsistente })) },
      { path: 'plan', lazy: () => import('./pages/app/Plan').then((m) => ({ Component: m.AppPlan })) },
      { path: 'settings', lazy: () => import('./pages/app/Ajustes').then((m) => ({ Component: m.AppAjustes })) },
    ],
  },
  {
    path: '/admin',
    HydrateFallback: () => null,
    lazy: () => import('./pages/_layouts/AdminLayout').then((m) => ({ Component: m.AdminLayout })),
    children: [
      { index: true, element: <Navigate to="/admin/clients" replace /> },
      { path: 'clients', lazy: () => import('./pages/admin/Clientes').then((m) => ({ Component: m.AdminClientes })) },
      { path: 'onboarding', lazy: () => import('./pages/admin/Onboarding').then((m) => ({ Component: m.AdminOnboarding })) },
      { path: 'templates', lazy: () => import('./pages/admin/Plantillas').then((m) => ({ Component: m.AdminPlantillas })) },
      { path: 'workflows', lazy: () => import('./pages/admin/Flujos').then((m) => ({ Component: m.AdminFlujos })) },
      { path: 'usage', lazy: () => import('./pages/admin/Consumo').then((m) => ({ Component: m.AdminConsumo })) },
      { path: 'briefs', lazy: () => import('./pages/admin/Briefs').then((m) => ({ Component: m.AdminBriefs })) },
    ],
  },
]
