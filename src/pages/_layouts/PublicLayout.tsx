import { Suspense, lazy } from 'react'
import { Outlet, ScrollRestoration } from 'react-router-dom'
import { PageTransition } from '../../components/layout/PageTransition'
import Footer from '../../components/sections/Footer'
import NavBar from '../../components/sections/NavBar'

/* Carga diferida del chatbot (3.5): no afecta la carga inicial. */
const Chat = lazy(() => import('../../components/chatbot/Chat'))

/** Marco del sitio público: barra superior y pie unificado en todas las
 * rutas. `relative z-0` en <main> encierra fondos fijos (p. ej. /pricing)
 * para que nunca tapen el footer (z-20) ni la barra superior (z-40). */
export function PublicLayout() {
  return (
    <div className="flex min-h-[100dvh] flex-col overflow-x-clip bg-bg text-ink">
      <NavBar />
      <main className="relative z-0 flex-1">
        <PageTransition>
          <Outlet />
        </PageTransition>
      </main>
      <Footer />
      <ScrollRestoration />
      <Suspense fallback={null}>
        <Chat />
      </Suspense>
    </div>
  )
}
