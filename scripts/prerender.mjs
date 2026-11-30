/*
 * Prerender del sitio público, después de `vite build` (cliente) y
 * `vite build --ssr` (dist-ssr). Escribe:
 *
 *  - un HTML con contenido real por cada página pública (dist/precios.html,
 *    dist/soluciones/agenda.html, ...), con su <head> de src/seo/site.ts.
 *    Vercel los sirve con cleanUrls;
 *  - dist/og/<página>.png, la tarjeta para redes de cada página
 *    (scripts/og-cards.mjs);
 *  - dist/404.html, que Vercel devuelve con estado 404 para cualquier
 *    ruta que no exista;
 *  - dist/app-shell.html, el shell vacío y noindex de /app y /admin
 *    (vercel.json reescribe esas rutas hacia él);
 *  - dist/sitemap.xml, dist/robots.txt y dist/llms.txt, desde la misma
 *    lista de páginas.
 *
 * Y revisa el sitio antes de publicarlo. El build falla si:
 *  - una página sale sin <h1>, o repite el título o la descripción de otra;
 *  - un enlace interno apunta a una ruta que no existe, o a un #ancla que
 *    no está en la página de destino;
 *  - las redirecciones de vercel.json no coinciden con LEGACY_REDIRECTS (URL viejas en español).
 */
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { writeCards } from './og-cards.mjs'

// React de producción en el render del servidor (sin avisos de desarrollo).
process.env.NODE_ENV = 'production'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const dist = join(root, 'dist')
const ssrDir = join(root, 'dist-ssr')

const {
  render,
  renderHead,
  seoForPath,
  cardFile,
  NOT_FOUND,
  PUBLIC_PAGES,
  SITE_NAME,
  SITE_URL,
  LEGACY_REDIRECTS,
  alternatesFor,
} = await import(pathToFileURL(join(ssrDir, 'entry-server.js')).href)

const template = readFileSync(join(dist, 'index.html'), 'utf8')
const SEO_BLOCK = /<!-- seo:start[\s\S]*?<!-- seo:end -->/
const ROOT_DIV = '<div id="root"></div>'
if (!SEO_BLOCK.test(template) || !template.includes(ROOT_DIV)) {
  throw new Error('dist/index.html no tiene el bloque seo:start/seo:end o el <div id="root"></div>.')
}

const errores = []
const avisos = []

// Cada página pública es un chunk lazy con su propio CSS. Sin enlazarlo en
// el HTML, el contenido prerenderizado se ve sin estilos hasta que el JS
// pide el chunk. El manifest de Vite dice qué archivos tiene cada fuente.
const manifest = JSON.parse(readFileSync(join(dist, '.vite', 'manifest.json'), 'utf8'))

function routeAssets(page) {
  if (!page.source) return '' // el inicio va en el chunk de entrada
  if (!manifest[page.source]) throw new Error(`El manifest de Vite no tiene ${page.source} (ruta ${page.path}).`)
  const css = new Set()
  const js = new Set()
  const visit = (key) => {
    const entry = manifest[key]
    if (!entry || entry.isEntry || js.has(entry.file)) return
    js.add(entry.file)
    for (const file of entry.css ?? []) css.add(file)
    for (const dep of entry.imports ?? []) visit(dep)
  }
  visit(page.source)
  // Lo que la plantilla ya enlaza (vendor, runtime) no se repite.
  for (const file of [...css, ...js]) {
    if (!template.includes(`/${file}`)) continue
    css.delete(file)
    js.delete(file)
  }
  return [
    ...[...css].map((f) => `<link rel="stylesheet" crossorigin href="/${f}">`),
    ...[...js].map((f) => `<link rel="modulepreload" crossorigin href="/${f}">`),
  ].join('\n    ')
}

function page(head, body = '', assets = '', lang = 'es') {
  return template
    .replace(/<html lang="[^"]*">/, `<html lang="${lang}">`)
    .replace(SEO_BLOCK, () => head)
    .replace('</head>', () => (assets ? `  ${assets}\n  </head>` : '</head>'))
    .replace(ROOT_DIV, () => `<div id="root">${body}</div>`)
}

function fileFor(path) {
  return path === '/' ? join(dist, 'index.html') : join(dist, `${path.slice(1)}.html`)
}

function write(file, content) {
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, content)
}

/* ------------------------------------------------------------------ */
/* Páginas                                                             */
/* ------------------------------------------------------------------ */

/** HTML del cuerpo de cada página, para revisar enlaces y anclas. */
const cuerpos = new Map()

for (const p of PUBLIC_PAGES) {
  const { html, head, lang } = await render(p.path)
  if (!html.includes('<h1')) errores.push(`${p.path}: se prerenderizó sin <h1>.`)
  if (seoForPath(p.path) !== p) errores.push(`${p.path}: seoForPath no devuelve su propia página.`)
  cuerpos.set(p.path, html)
  write(fileFor(p.path), page(head, html, routeAssets(p), lang))
  console.log(`prerender  ${p.path}`)
}

{
  const { html, head } = await render('/__pagina-que-no-existe__')
  write(join(dist, '404.html'), page(head, html, routeAssets(NOT_FOUND)))
  console.log('prerender  404.html')
}

write(join(dist, 'app-shell.html'), page(renderHead(seoForPath('/app'))))
console.log('shell      app-shell.html')

const tarjetas = await writeCards(PUBLIC_PAGES, join(dist, 'og'), cardFile)
console.log(`og         ${tarjetas} tarjetas`)

/* ------------------------------------------------------------------ */
/* Revisión                                                            */
/* ------------------------------------------------------------------ */

// Títulos y descripciones: únicos, y de un largo que Google muestre completo.
for (const campo of ['title', 'description']) {
  const vistos = new Map()
  for (const p of PUBLIC_PAGES) {
    const otro = vistos.get(p[campo])
    if (otro) errores.push(`${p.path}: repite el ${campo} de ${otro}.`)
    vistos.set(p[campo], p.path)
  }
}
for (const p of PUBLIC_PAGES) {
  const n = p.description.length
  if (n < 70 || n > 170) avisos.push(`${p.path}: la descripción tiene ${n} caracteres (ideal: 70 a 170).`)
  const titulo = p.path === '/' ? p.title : `${p.title} | ${SITE_NAME}`
  if (titulo.length > 70) avisos.push(`${p.path}: el título tiene ${titulo.length} caracteres; Google puede cortarlo.`)
}

// Enlaces internos: cada href="/..." de cada página tiene que llevar a una
// página, una redirección conocida, el panel o un archivo publicado. Con
// #ancla, el id tiene que existir en la página de destino.
const paginas = new Set(PUBLIC_PAGES.map((p) => p.path))
const redirecciones = new Map(LEGACY_REDIRECTS.map((r) => [r.source, r.destination]))

for (const [desde, html] of cuerpos) {
  for (const [, crudo] of html.matchAll(/href="(\/[^"]*)"/g)) {
    const href = crudo.replace(/&amp;/g, '&')
    if (href.startsWith('//')) continue
    const [sinAncla, ancla] = href.split('#')
    let destino = sinAncla.split('?')[0] || '/'
    if (destino.length > 1) destino = destino.replace(/\/+$/, '')
    if (redirecciones.has(destino)) {
      avisos.push(`${desde}: enlaza ${destino}, que redirige; mejor enlazar ${redirecciones.get(destino)}.`)
      continue
    }
    if (/^\/(app|admin)(\/|$)/.test(destino)) continue
    if (!paginas.has(destino)) {
      if (!existsSync(join(dist, destino))) errores.push(`${desde}: enlace roto a ${href}.`)
      continue
    }
    if (ancla && !cuerpos.get(destino).includes(`id="${ancla}"`)) {
      errores.push(`${desde}: el enlace ${href} apunta a un #${ancla} que no existe en ${destino}.`)
    }
  }
}

// Redirecciones de soluciones sueltas: vercel.json tiene que llevar
// exactamente las de LEGACY_REDIRECTS (las URL viejas siguen enlazadas
// desde afuera y Google las tiene en su índice).
{
  const vercel = JSON.parse(readFileSync(join(root, 'vercel.json'), 'utf8'))
  const enVercel = new Map((vercel.redirects ?? []).map((r) => [r.source, r]))
  for (const r of LEGACY_REDIRECTS) {
    const v = enVercel.get(r.source)
    if (!v) errores.push(`vercel.json: falta la redirección ${r.source} → ${r.destination}.`)
    else if (v.destination !== r.destination || v.permanent !== true) {
      errores.push(`vercel.json: ${r.source} debe ir a ${r.destination} con "permanent": true.`)
    }
    if (paginas.has(r.source)) errores.push(`${r.source} es a la vez página y redirección.`)
  }
  for (const rw of vercel.rewrites ?? []) {
    if (rw.source.startsWith('/solutions')) {
      errores.push(`vercel.json: el rewrite ${rw.source} sirve una página para URLs que no existen (soft 404).`)
    }
  }
}

for (const a of avisos) console.warn(`aviso      ${a}`)
if (errores.length) {
  for (const e of errores) console.error(`ERROR      ${e}`)
  throw new Error(`El prerender encontró ${errores.length} error(es) de SEO; ver arriba.`)
}

/* ------------------------------------------------------------------ */
/* sitemap.xml, robots.txt y llms.txt                                  */
/* ------------------------------------------------------------------ */

const loc = (path) => `${SITE_URL}${path === '/' ? '/' : path}`
const indexables = PUBLIC_PAGES.filter((p) => !p.noindex)

// <lastmod> solo donde hay una fecha real de edición (el blog): una fecha
// que no refleja un cambio de contenido hace que Google ignore el campo
// en todo el archivo.
// Cada URL declara sus dos versiones (es, en) y x-default, igual que el
// hreflang del <head>.
const alternas = (p) => {
  const alt = alternatesFor(p)
  return [
    `<xhtml:link rel="alternate" hreflang="es" href="${loc(alt.es)}"/>`,
    `<xhtml:link rel="alternate" hreflang="en" href="${loc(alt.en)}"/>`,
    `<xhtml:link rel="alternate" hreflang="x-default" href="${loc(alt.es)}"/>`,
  ].join('')
}
const urls = indexables
  .map((p) => `  <url><loc>${loc(p.path)}</loc>${p.lastmod ? `<lastmod>${p.lastmod}</lastmod>` : ''}${alternas(p)}</url>`)
  .join('\n')
write(
  join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls}\n</urlset>\n`,
)

// /app y /admin no se bloquean aquí: un Disallow impide que Google lea su
// noindex, y una URL bloqueada pero enlazada igual se indexa sin snippet.
write(join(dist, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`)

// llms.txt (llmstxt.org): el mapa del sitio en Markdown para los
// asistentes de IA que responden preguntas con la web.
{
  // Rutas sin el prefijo de idioma: /en/pricing → /pricing.
  const base = (p) => (p.locale === 'en' ? p.path.slice(3) || '/' : p.path)
  const grupos = [
    ['Soluciones', (p) => base(p).startsWith('/solutions')],
    ['Industrias', (p) => base(p).startsWith('/industries')],
    ['Guías', (p) => base(p).startsWith('/blog/')],
    ['Empresa', (p) => ['/pricing', '/demos', '/case-studies', '/about', '/contact', '/get-started'].includes(base(p))],
    ['English', (p) => p.locale === 'en' && ['/', '/solutions', '/industries', '/pricing', '/demos', '/blog', '/about', '/contact'].includes(base(p))],
    ['Optional', (p) => p.locale === 'es' && ['/privacy', '/terms', '/refunds', '/blog'].includes(base(p))],
  ]
  const lineas = [`# ${SITE_NAME}`, '', `> ${PUBLIC_PAGES[0].description}`, '']
  for (const [titulo, filtro] of grupos) {
    // Las secciones temáticas listan la versión en español; la sección
    // English da la entrada a las páginas principales en inglés.
    const items = indexables.filter((p) => (titulo === 'English' ? filtro(p) : p.locale === 'es' && filtro(p)))
    if (!items.length) continue
    lineas.push(`## ${titulo}`, '')
    for (const p of items) lineas.push(`- [${p.title}](${loc(p.path)}): ${p.description}`)
    lineas.push('')
  }
  write(join(dist, 'llms.txt'), lineas.join('\n'))
}

console.log(`sitemap    ${indexables.length} URLs, robots.txt, llms.txt`)

rmSync(ssrDir, { recursive: true, force: true })
// El manifest no se publica: solo servía al prerender.
rmSync(join(dist, '.vite'), { recursive: true, force: true })
