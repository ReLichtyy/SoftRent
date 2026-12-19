import { existsSync } from 'node:fs'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { join } from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, normalizePath, type Plugin, type ViteDevServer } from 'vite'

/*
 * Solo en `npm run dev`: sirve /api/<nombre> con la misma Vercel Function de
 * api/<nombre>.ts (exports por método con Request/Response web), sin Vercel
 * CLI. Carga las variables de .env / .env.local (todas, no solo VITE_) en
 * process.env del servidor de desarrollo; nunca llegan al cliente. No
 * participa en `vite build` ni en el prerender.
 */
function vercelApiInDev(): Plugin {
  return {
    name: 'softrent:vercel-api-dev',
    apply: 'serve',
    configResolved(config) {
      const env = loadEnv(config.mode, config.envDir, '')
      for (const [key, value] of Object.entries(env)) {
        if (process.env[key] === undefined) process.env[key] = value
      }
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const pathname = new URL(req.url ?? '/', 'http://localhost').pathname
        if (!pathname.startsWith('/api/')) return next()
        serveApi(server, pathname.slice('/api/'.length), req, res).catch((error: unknown) => {
          if (error instanceof Error) server.ssrFixStacktrace(error)
          console.error(`[dev api] ${req.method} ${pathname} failed`, error)
          if (!res.headersSent) sendJson(res, 500, { error: 'Error interno del servidor (dev).' })
          else res.end()
        })
      })
    },
  }
}

function sendJson(res: ServerResponse, status: number, body: unknown) {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json')
  res.end(JSON.stringify(body))
}

async function serveApi(server: ViteDevServer, name: string, req: IncomingMessage, res: ServerResponse) {
  if (!/^[a-z0-9-]+$/.test(name) || !existsSync(join(server.config.root, 'api', `${name}.ts`))) {
    return sendJson(res, 404, { error: 'Ruta de API no encontrada.' })
  }
  const mod = await server.ssrLoadModule(`/api/${name}.ts`)
  const method = req.method ?? 'GET'
  const handler: unknown = mod[method]
  if (typeof handler !== 'function') {
    res.setHeader('Allow', Object.keys(mod).filter((k) => /^[A-Z]+$/.test(k)).join(', '))
    return sendJson(res, 405, { error: 'Método no permitido.' })
  }

  const headers = new Headers()
  for (const [key, value] of Object.entries(req.headers)) {
    if (value !== undefined) headers.set(key, Array.isArray(value) ? value.join(', ') : value)
  }
  const chunks: Buffer[] = []
  if (method !== 'GET' && method !== 'HEAD') for await (const chunk of req) chunks.push(chunk as Buffer)
  const request = new Request(new URL(req.url ?? '/', `http://${req.headers.host ?? 'localhost'}`), {
    method,
    headers,
    body: chunks.length > 0 ? Buffer.concat(chunks) : undefined,
  })

  const response: Response = await handler(request)
  res.statusCode = response.status
  response.headers.forEach((value, key) => res.setHeader(key, value))
  res.end(Buffer.from(await response.arrayBuffer()))
}

/*
 * Solo en `vite build` (bundle del navegador y SSR del prerender): falla si
 * el grafo llega a código del servidor, src/server/ o api/, o al paquete
 * stripe. Ese código lee secretos de process.env y llama a la API de Stripe;
 * en el navegador solo se importan sus tipos (`import type`, que no deja
 * rastro en el bundle). tests/bundle-boundary.test.ts da el mismo aviso
 * antes, pero solo ve imports relativos; esto ve el grafo que de verdad se
 * empaqueta (alias, paquetes, imports indirectos).
 *  - resolveId: el import que lo pide (con quién lo importa) y el `stripe`
 *    bare, que en el build SSR queda externo y nunca se carga.
 *  - load: respaldo para cualquier archivo prohibido que llegue a cargarse.
 */
const SERVER_ONLY_FIX =
  'Server-only code (src/server/, api/, stripe) must stay out of the bundle; from browser code import only its types (import type).'

function serverCodeOutOfBundle(): Plugin {
  let serverDirs: string[] = []

  const stripQuery = (id: string) => id.replace(/^\0/, '').replace(/[?#].*$/, '')
  const isStripePackage = (path: string) => /(^|\/)node_modules\/stripe\//.test(path)
  const isStripeSpecifier = (source: string) => source === 'stripe' || source.startsWith('stripe/')
  const forbidden = (id: string) => {
    const path = normalizePath(stripQuery(id))
    return serverDirs.some((dir) => path.startsWith(dir)) || isStripePackage(path)
  }

  return {
    name: 'softrent:server-code-out-of-bundle',
    apply: 'build',
    enforce: 'pre',
    configResolved(config) {
      const root = normalizePath(config.root)
      serverDirs = [`${root}/src/server/`, `${root}/api/`]
    },
    async resolveId(source, importer, options) {
      const where = `the ${this.environment.name} build`
      if (isStripeSpecifier(source)) {
        this.error(`'${source}' imported by ${importer ?? '(entry)'} reached ${where}. ${SERVER_ONLY_FIX}`)
      }
      const resolved = await this.resolve(source, importer, { ...options, skipSelf: true })
      if (resolved && forbidden(resolved.id)) {
        this.error(`${resolved.id} imported by ${importer ?? '(entry)'} reached ${where}. ${SERVER_ONLY_FIX}`)
      }
      // null: la resolución sigue su curso normal.
      return null
    },
    load(id) {
      if (forbidden(id)) this.error(`${id} reached the ${this.environment.name} build. ${SERVER_ONLY_FIX}`)
      return null
    },
  }
}

/*
 * Solo en `vite build` del navegador: sin VITE_STRIPE_PORTAL_URL el sitio
 * sale sin enlace al portal de clientes de Stripe (src/lib/checkout.ts).
 * No falla el build (un preview sin pagos es válido): avisa en la salida.
 */
export function portalUrlBuildWarning(env: Record<string, string | undefined>): string | null {
  if (env.VITE_STRIPE_PORTAL_URL?.trim()) return null
  return 'VITE_STRIPE_PORTAL_URL is not set: this build has no link to the Stripe customer portal. Set it in Vercel (or .env.local) and rebuild; see docs/stripe.md.'
}

function warnMissingPortalUrl(): Plugin {
  return {
    name: 'softrent:warn-missing-portal-url',
    apply: 'build',
    configResolved(config) {
      if (config.build.ssr) return
      const warning = portalUrlBuildWarning(config.env)
      if (warning) console.warn(`\n[softrent] ${warning}\n`)
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  server: {
    port: 5174,
  },
  plugins: [react(), tailwindcss(), vercelApiInDev(), serverCodeOutOfBundle(), warnMissingPortalUrl()],
  build: {
    /* scripts/prerender.mjs lee el manifest para enlazar el CSS y los
     * chunks de cada ruta en su HTML estático. */
    manifest: true,
    /* División de vendor: el núcleo de React, GSAP y los íconos se
     * cachean por separado del código de la app (iteración 4). */
    rolldownOptions: {
      output: {
        advancedChunks: {
          groups: [
            {
              name: 'vendor-react',
              test: /node_modules[\\/](react-dom|react-router|react[/]|scheduler)/,
            },
            { name: 'vendor-gsap', test: /node_modules[\\/]gsap/ },
            {
              name: 'vendor-icons',
              test: /node_modules[\\/]@phosphor-icons/,
            },
          ],
        },
      },
    },
  },
})
