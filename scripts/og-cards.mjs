/*
 * Tarjetas para redes (og:image), una por página, en el build.
 *
 * satori convierte un árbol de nodos en SVG (con el texto en trazos, así
 * que no depende de las fuentes del servidor) y resvg lo pasa a PNG.
 * El texto de cada tarjeta sale de `card` en src/seo/site.ts.
 *
 * Uso:
 *   - desde prerender.mjs: await writeCards(pages, dir, cardFile)
 *   - vista previa local:  node scripts/og-cards.mjs [carpeta]
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { Resvg } from '@resvg/resvg-js'
import satori from 'satori'

const require = createRequire(import.meta.url)
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')

/** WhatsApp deja de mostrar la imagen, sin avisar, por encima de ~300 KB. */
const MAX_BYTES = 300 * 1024
const W = 1200
const H = 630

const font = (pkg, file) => readFileSync(require.resolve(`${pkg}/files/${file}`))
const fonts = [
  { name: 'Figtree', data: font('@fontsource/figtree', 'figtree-latin-400-normal.woff'), weight: 400 },
  { name: 'Figtree', data: font('@fontsource/figtree', 'figtree-latin-600-normal.woff'), weight: 600 },
  { name: 'Figtree', data: font('@fontsource/figtree', 'figtree-latin-700-normal.woff'), weight: 700 },
  { name: 'Newsreader', data: font('@fontsource/newsreader', 'newsreader-latin-400-normal.woff'), weight: 400 },
]

const symbol = `data:image/png;base64,${readFileSync(join(root, 'public', 'softrent-symbol.png')).toString('base64')}`

const C = {
  bg: '#0f0e0d',
  ink: '#f4ede5',
  muted: '#a39a90',
  line: '#2a2622',
  brand: '#ea1b25',
}

/** h('div', estilo, ...hijos): nodos para satori sin JSX. */
function h(type, style, ...children) {
  const kids = children.flat().filter((c) => c !== null && c !== undefined && c !== false)
  return { type, props: { style: { display: 'flex', ...style }, children: kids.length === 1 ? kids[0] : kids } }
}

const img = (src, width, height, style = {}) => ({ type: 'img', props: { src, width, height, style } })

/** El tamaño del título baja con el largo, para que quepa en 3 líneas. */
function titleSize(text) {
  const n = text.length
  if (n <= 32) return 88
  if (n <= 48) return 74
  if (n <= 64) return 64
  return 56
}

function card({ etiqueta, titulo, acento }) {
  // `acento`: la parte final del título que va en rojo (solo el inicio).
  const size = titleSize(titulo)
  const corte = acento && titulo.endsWith(acento) ? titulo.length - acento.length : titulo.length
  return h(
    'div',
    {
      width: W,
      height: H,
      position: 'relative',
      backgroundColor: C.bg,
      // Luz roja desenfocada arriba a la derecha y un piso cálido: el
      // mismo ambiente oscuro del sitio, sin fotos.
      backgroundImage: [
        'radial-gradient(circle at 92% 8%, rgba(234,27,37,0.34), rgba(234,27,37,0) 46%)',
        'radial-gradient(circle at 8% 112%, rgba(140,70,35,0.30), rgba(140,70,35,0) 50%)',
      ].join(', '),
      fontFamily: 'Figtree',
      color: C.ink,
      padding: '64px 76px',
      flexDirection: 'column',
      justifyContent: 'space-between',
    },
    // Símbolo grande, recortado por el borde derecho.
    img(symbol, 384, 400, { position: 'absolute', right: -70, top: 140, opacity: 0.08 }),
    h(
      'div',
      { alignItems: 'center', gap: 16 },
      img(symbol, 44, 46),
      h('div', { fontSize: 38, fontWeight: 700, letterSpacing: -0.5 }, h('span', {}, 'Soft'), h('span', { color: C.brand }, 'Rent')),
    ),
    h(
      'div',
      { flexDirection: 'column', maxWidth: 940 },
      h(
        'div',
        { alignItems: 'center', gap: 14, fontSize: 22, fontWeight: 600, color: C.muted, letterSpacing: 3, textTransform: 'uppercase' },
        h('div', { width: 28, height: 3, backgroundColor: C.brand, borderRadius: 2 }),
        etiqueta,
      ),
      h(
        'div',
        // Palabra por palabra, para que la parte en rojo siga la línea sin
        // sangría al partirse.
        { marginTop: 26, fontFamily: 'Newsreader', fontSize: size, lineHeight: 1.06, letterSpacing: -1.2, flexWrap: 'wrap', columnGap: Math.round(size * 0.24) },
        titulo.split(' ').map((palabra, i, todas) => {
          const inicio = todas.slice(0, i).join(' ').length + (i ? 1 : 0)
          return h('span', inicio >= corte ? { color: '#ff5a5f' } : {}, palabra)
        }),
      ),
    ),
    h(
      'div',
      { alignItems: 'center', justifyContent: 'space-between', borderTop: `1px solid ${C.line}`, paddingTop: 26, fontSize: 24 },
      h('div', { fontWeight: 600 }, 'softrent.dev'),
      h('div', { color: C.muted }, 'Reservas · Pedidos · Cobros · WhatsApp con IA'),
    ),
  )
}

export async function renderCard(spec) {
  const svg = await satori(card(spec), { width: W, height: H, fonts })
  const png = new Resvg(svg, { fitTo: { mode: 'width', value: W } }).render().asPng()
  if (png.length > MAX_BYTES) {
    throw new Error(`La tarjeta "${spec.titulo}" pesa ${Math.round(png.length / 1024)} KB (máximo 300 KB).`)
  }
  return png
}

/** Escribe <outDir>/<archivo>.png de cada página con tarjeta. */
export async function writeCards(pages, outDir, cardFile) {
  mkdirSync(outDir, { recursive: true })
  let total = 0
  for (const page of pages) {
    if (!page.card) continue
    writeFileSync(join(outDir, cardFile(page.path)), await renderCard(page.card))
    total += 1
  }
  return total
}

// Vista previa: node scripts/og-cards.mjs [carpeta]
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const out = resolve(process.argv[2] ?? join(root, 'og-preview'))
  const { PUBLIC_PAGES, cardFile } = await import(pathToFileURL(join(root, 'src', 'seo', 'site.ts')).href)
  const n = await writeCards(PUBLIC_PAGES, out, cardFile)
  console.log(`${n} tarjetas en ${out}`)
}
