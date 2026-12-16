/*
 * SEO del sitio: una sola fuente para el <head> de cada ruta.
 *
 * La usan tres consumidores y ninguno escribe etiquetas por su cuenta:
 *  - scripts/prerender.mjs, que escribe el HTML estático de cada página
 *    pública, su tarjeta para redes, el sitemap.xml, el robots.txt y el
 *    llms.txt;
 *  - main.tsx, que actualiza el <head> en cada navegación del lado del
 *    cliente (carga este módulo aparte, después de hidratar);
 *  - el shell de /app y /admin (noindex).
 *
 * Reglas (adaptadas del playbook de SEO de deska.dev):
 *  - Toda página declara canonical propio: sin él, una URL con ?utm=
 *    compite como página aparte.
 *  - Toda página emite su bloque OpenGraph y Twitter completo, con su
 *    propia tarjeta. Si no, al compartirla en WhatsApp se ve la del inicio.
 *  - El sufijo " | SoftRent" se escribe a mano también en og:title.
 *  - Las superficies que no son para buscadores llevan noindex, follow.
 *  - El JSON-LD describe solo lo que la página muestra: un FAQPage solo
 *    donde las preguntas están a la vista.
 *  - Las páginas de categoría, industria y blog salen del contenido
 *    (content/): agregar una entrada ahí crea su página, su tarjeta y
 *    su lugar en el sitemap.
 *  - Cada página existe en español (raíz) y en inglés (/en). Las dos
 *    versiones se enlazan con hreflang y x-default apunta al español.
 */

import { articulosOrdenados as articulosEs, palabras, type Articulo } from '../content/blog'
import { contacto } from '../content/contacto'
import { PAYMENT_RECEIVED_PATH } from '../lib/checkout-routes'
import { articulosOrdenados as articulosEn } from '../content/en/blog'
import { faq as faqEn } from '../content/en/faq'
import { industrias as industriasEn } from '../content/en/industrias'
import { categorias as categoriasEn, soluciones as solucionesEn } from '../content/en/soluciones'
import { categoriasDetalle as detalleEn } from '../content/en/solucionesCategorias'
import { faq as faqEs } from '../content/faq'
import { industrias as industriasEs, type Industria } from '../content/industrias'
import { categorias as categoriasEs, soluciones as solucionesEs } from '../content/soluciones'
import { categoriasDetalle as detalleEs, type CategoriaDetalle } from '../content/solucionesCategorias'
import type { PreguntaFrecuente, Solucion, SolucionCategoria } from '../content/types'
import { basePath, localeOf, localize, LOCALE_TAG, LOCALES, OG_LOCALE, type Locale } from '../i18n/locale'
import {
  LEGACY_ARTICLES,
  LEGACY_CATEGORIES,
  LEGACY_INDUSTRIES,
  LEGACY_PAGES,
  LEGACY_PANEL,
  LEGACY_SOLUTIONS,
} from './legacy'

export const SITE_URL = 'https://www.softrent.dev'
export const SITE_NAME = 'SoftRent'
export const THEME_COLOR = '#0f0e0d'

/** Subir cuando cambie el dibujo de las tarjetas, para que WhatsApp,
 * Facebook y X no sirvan la versión vieja que tienen en caché. */
export const CARD_VERSION = 3

/** Las tarjetas se generan en el build (scripts/og-cards.mjs) como PNG
 * de 1200×630 bajo 300 KB, el límite en que WhatsApp deja de mostrarlas
 * sin avisar. */
export const CARD_SIZE = { width: 1200, height: 630 }

/** Lo que dibuja la tarjeta de una página (scripts/og-cards.mjs). */
export type CardSpec = {
  /** Línea chica sobre el título: la sección. */
  etiqueta: string
  /** Título grande de la tarjeta. */
  titulo: string
  /** Final del título que se pinta en rojo. */
  acento?: string
}

export type PageSeo = {
  /** Ruta canónica, sin barra final (salvo el inicio). /en/... en inglés. */
  path: string
  /** Idioma de la página. */
  locale: Locale
  /** Título sin sufijo; el inicio usa el suyo completo. */
  title: string
  description: string
  noindex?: boolean
  /** Bloques JSON-LD propios de la página. */
  jsonLd?: Record<string, unknown>[]
  /** Módulo de la página, para que el prerender enlace su CSS y sus
   * chunks (manifest de Vite). El inicio va en el chunk de entrada. */
  source?: string
  /** Tarjeta propia. Sin ella, la página usa la del inicio de su idioma. */
  card?: CardSpec
  /** AAAA-MM-DD de la última edición real del contenido. Solo lo llevan
   * las páginas con fecha propia (el blog): una fecha que no refleja un
   * cambio real hace que Google ignore el campo en todo el sitemap. */
  lastmod?: string
  /** og:type article y sus fechas, para los artículos. */
  article?: { published: string; modified: string; section: string }
}

/* ------------------------------------------------------------------ */
/* Contenido y textos por idioma                                       */
/* ------------------------------------------------------------------ */

type Contenido = {
  articulos: Articulo[]
  faq: PreguntaFrecuente[]
  industrias: Industria[]
  categorias: { id: SolucionCategoria; titulo: string }[]
  soluciones: Solucion[]
  detalle: Record<SolucionCategoria, CategoriaDetalle>
}

const contenido: Record<Locale, Contenido> = {
  es: { articulos: articulosEs, faq: faqEs, industrias: industriasEs, categorias: categoriasEs, soluciones: solucionesEs, detalle: detalleEs },
  en: { articulos: articulosEn, faq: faqEn, industrias: industriasEn, categorias: categoriasEn, soluciones: solucionesEn, detalle: detalleEn },
}

type Pagina = { title: string; description: string; card: CardSpec }

const textos = {
  es: {
    inicio: 'Inicio',
    soluciones: 'Soluciones',
    industrias: 'Industrias',
    blog: 'Blog',
    blogDe: `Blog de ${SITE_NAME}`,
    slogan: 'Tu negocio, potenciado por IA.',
    orgDescripcion:
      'Software B2B a la medida con IA integrada para pymes de servicios en Costa Rica: reservas, pedidos, cobros y atención por WhatsApp y web.',
    softwareDe: (nombre: string) => `Software de ${nombre.toLowerCase()} con IA`,
    home: {
      title: 'SoftRent: software con IA para pymes de servicios en Costa Rica',
      description:
        'Sistemas de reservas, pedidos, cobros y atención por WhatsApp con IA integrada, hechos a la medida de pymes de servicios en Costa Rica. Lo dejamos funcionando en días.',
      card: { etiqueta: 'Software con IA · Costa Rica', titulo: 'Tu negocio, potenciado por IA.', acento: 'por IA.' },
    },
    solutions: {
      title: 'Soluciones: lo que hace a mano, resuelto con un mensaje',
      description:
        'Agenda, chat y web, cobros y caja, inventario y precios, clientes nuevos y clientes que vuelven: cómo SoftRent resuelve con IA las tareas que su negocio repite cada día.',
      card: { etiqueta: 'Soluciones', titulo: 'Lo que haces a mano, resuelto con un mensaje.' },
    },
    industries: {
      title: 'Industrias: citas, pedidos y servicios',
      description:
        'Sistemas con IA para negocios con citas, comercios que venden por WhatsApp y servicios técnicos en Costa Rica, cada uno con su plantilla lista para ajustar.',
      card: { etiqueta: 'Industrias', titulo: 'Citas, pedidos y servicios: una plantilla para cada negocio.' },
    },
    pricing: {
      title: 'Precios y planes',
      description:
        'Planes mensuales en colones y dólares para cada etapa de su negocio. Implementación de pago único, prorrateable en 3 meses.',
      card: { etiqueta: 'Precios', titulo: 'Un plan para cada etapa de su negocio.' },
    },
    demos: {
      title: 'Demos en vivo',
      description:
        'Pruebe SoftRent antes de decidir: demos públicas de SoftRent Citas, Pedidos y Servicios, con el asistente de IA funcionando.',
      card: { etiqueta: 'Demos', titulo: 'Pruébelo antes de decidir.' },
    },
    cases: {
      title: 'Casos y resultados',
      description: 'Ejemplos de lo que logra un negocio de servicios cuando responde, agenda y cobra solo con SoftRent.',
      card: { etiqueta: 'Casos', titulo: 'Lo que cambia cuando el negocio responde, agenda y cobra solo.' },
    },
    blogPage: {
      title: 'Blog: guías para negocios de servicios',
      description:
        'Guías prácticas para dueños de negocios de servicios: reservas por WhatsApp, citas perdidas, cobros digitales y más.',
      card: { etiqueta: 'Blog', titulo: 'Guías para negocios de servicios en Costa Rica.' },
    },
    about: {
      title: 'Nosotros',
      description:
        'Hacemos software para las pymes de servicios de Costa Rica: simple, en su idioma y a la medida. Conozca quiénes somos y cómo trabajamos.',
      card: { etiqueta: 'Nosotros', titulo: 'Software simple, en su idioma y a la medida.' },
    },
    contact: {
      title: 'Contacto y soporte',
      description:
        'Canales directos de ventas, soporte técnico, facturación y atención al cliente de SoftRent, con horarios de atención y métodos de pago aceptados.',
      card: { etiqueta: 'Contacto', titulo: 'Ventas, soporte y facturación directa.' },
    },
    start: {
      title: 'Comenzar: cuéntenos de su negocio',
      description: 'Cuéntenos cómo funciona su negocio y le armamos una propuesta de sistema a la medida, sin compromiso.',
      card: { etiqueta: 'Comenzar', titulo: 'Cuéntenos de su negocio.' },
    },
    privacy: {
      title: 'Privacidad',
      description: 'Cómo tratamos los datos de su negocio y de sus clientes bajo la Ley 8968. En lenguaje claro, sin letra chica.',
    },
    terms: {
      title: 'Términos del servicio',
      description: 'Las reglas claras de cómo trabajamos con su negocio: planes, implementación, pagos, cancelación y soporte.',
    },
    refunds: {
      title: 'Política de reembolsos y cancelaciones',
      description:
        'Condiciones claras de reembolsos, cancelación de suscripciones mensuales y anuales, plazos de devolución y resolución de disputas en SoftRent.',
    },
    paymentReceived: {
      title: 'Pago recibido',
      description: 'Recibimos su pago. Le escribimos por WhatsApp para elegir sus servicios y arrancar.',
    },
    notFound: { title: 'Página no encontrada', description: 'La dirección no existe o cambió.' },
    panel: { title: 'Panel', description: 'Panel de SoftRent.' },
  },
  en: {
    inicio: 'Home',
    soluciones: 'Solutions',
    industrias: 'Industries',
    blog: 'Blog',
    blogDe: `${SITE_NAME} Blog`,
    slogan: 'Your business, powered by AI.',
    orgDescripcion:
      'Custom B2B software with built-in AI for service SMBs in Costa Rica: bookings, orders, payments and customer service over WhatsApp and the web.',
    softwareDe: (nombre: string) => `AI ${nombre.toLowerCase()} software`,
    home: {
      title: 'SoftRent: AI software for service businesses in Costa Rica',
      description:
        'Booking, ordering, payment and WhatsApp customer service systems with built-in AI, tailored to service businesses in Costa Rica. Up and running in days.',
      card: { etiqueta: 'AI software · Costa Rica', titulo: 'Your business, powered by AI.', acento: 'by AI.' },
    },
    solutions: {
      title: 'Solutions: what you do by hand, solved with a message',
      description:
        'Scheduling, chat and web, payments and cash, inventory and pricing, new and repeat customers: how SoftRent uses AI to handle the tasks your business repeats every day.',
      card: { etiqueta: 'Solutions', titulo: 'What you do by hand, solved with a message.' },
    },
    industries: {
      title: 'Industries: appointments, orders and services',
      description:
        'AI systems for appointment-based businesses, shops that sell on WhatsApp and technical services in Costa Rica, each with a template ready to adjust.',
      card: { etiqueta: 'Industries', titulo: 'Appointments, orders and services: a template for every business.' },
    },
    pricing: {
      title: 'Pricing and plans',
      description:
        'Monthly plans in colones and US dollars for every stage of your business. One-time implementation fee, payable over 3 months.',
      card: { etiqueta: 'Pricing', titulo: 'A plan for every stage of your business.' },
    },
    demos: {
      title: 'Live demos',
      description:
        'Try SoftRent before you decide: public demos of SoftRent Appointments, Orders and Services, with the AI assistant up and running.',
      card: { etiqueta: 'Demos', titulo: 'Try it before you decide.' },
    },
    cases: {
      title: 'Case studies and results',
      description: 'Examples of what a service business achieves when it replies, books and collects payments on its own with SoftRent.',
      card: { etiqueta: 'Case studies', titulo: 'What changes when your business replies, books and collects on its own.' },
    },
    blogPage: {
      title: 'Blog: guides for service businesses',
      description:
        'Practical guides for service business owners: WhatsApp bookings, missed appointments, digital payments and more.',
      card: { etiqueta: 'Blog', titulo: 'Guides for service businesses in Costa Rica.' },
    },
    about: {
      title: 'About us',
      description:
        'We build software for service SMBs in Costa Rica: simple, in plain language and tailored to you. Learn who we are and how we work.',
      card: { etiqueta: 'About', titulo: 'Simple software, in plain language, built for you.' },
    },
    contact: {
      title: 'Contact and support',
      description:
        'Direct sales, technical support, billing and customer service channels for SoftRent, with support hours and accepted payment methods.',
      card: { etiqueta: 'Contact', titulo: 'Sales, support and billing, direct.' },
    },
    start: {
      title: 'Get started: tell us about your business',
      description: 'Tell us how your business works and we’ll put together a proposal for a system built for you, with no commitment.',
      card: { etiqueta: 'Get started', titulo: 'Tell us about your business.' },
    },
    privacy: {
      title: 'Privacy policy',
      description: 'How we handle your business’s and your customers’ data under Costa Rica’s Law 8968. In plain language, no fine print.',
    },
    terms: {
      title: 'Terms of service',
      description: 'The clear rules for how we work with your business: plans, implementation, payments, cancellation and support.',
    },
    refunds: {
      title: 'Refund and cancellation policy',
      description:
        'Clear terms for refunds, cancellation of monthly and annual subscriptions, refund timelines and dispute resolution at SoftRent.',
    },
    paymentReceived: {
      title: 'Payment received',
      description: 'We received your payment. We’ll message you on WhatsApp to choose your services and get started.',
    },
    notFound: { title: 'Page not found', description: 'This address doesn’t exist or has changed.' },
    panel: { title: 'Dashboard', description: 'SoftRent dashboard.' },
  },
} satisfies Record<Locale, Record<string, unknown>>

/* ------------------------------------------------------------------ */
/* JSON-LD compartido                                                  */
/* ------------------------------------------------------------------ */

const ORG_ID = `${SITE_URL}/#organization`

function absolute(path: string): string {
  return path.startsWith('http') ? path : `${SITE_URL}${path === '/' ? '/' : path}`
}

/** Archivo de la tarjeta de una ruta: /solutions/scheduling →
 * solutions-scheduling.png; /en/pricing → en-pricing.png. */
export function cardFile(path: string): string {
  return path === '/' ? 'inicio.png' : `${path.slice(1).replace(/\//g, '-')}.png`
}

function cardUrl(path: string): string {
  return `/og/${cardFile(path)}?v=${CARD_VERSION}`
}

const lang = (locale: Locale) => LOCALE_TAG[locale]
const enRuta = (locale: Locale, path: string) => localize(path, locale)

function organizacion(locale: Locale): Record<string, unknown> {
  const t = textos[locale]
  return {
    '@type': 'Organization',
    '@id': ORG_ID,
    name: SITE_NAME,
    ...(contacto.razonSocial ? { legalName: contacto.razonSocial } : {}),
    ...(contacto.identificacionLegal ? { taxID: contacto.identificacionLegal } : {}),
    url: `${SITE_URL}/`,
    logo: { '@type': 'ImageObject', url: `${SITE_URL}/icon-512.png`, width: 512, height: 512 },
    image: absolute(cardUrl(enRuta(locale, '/'))),
    email: contacto.correo,
    ...(contacto.telefono ? { telephone: contacto.telefono } : {}),
    ...(contacto.direccionFisica
      ? {
          address: {
            '@type': 'PostalAddress',
            addressLocality: 'Charlotte',
            addressRegion: 'NC',
            addressCountry: 'US',
          },
        }
      : {}),
    slogan: t.slogan,
    description: t.orgDescripcion,
    areaServed: [
      { '@type': 'Country', name: 'Costa Rica' },
      { '@type': 'Country', name: 'United States' },
    ],
    knowsLanguage: ['es', 'en'],
    contactPoint: [
      { contactType: 'sales', email: contacto.correo, phone: true },
      { contactType: 'customer support', email: contacto.correoSoporte, phone: true },
      { contactType: 'billing support', email: contacto.correoSoporte, phone: false },
    ].map((c) => ({
      '@type': 'ContactPoint',
      contactType: c.contactType,
      email: c.email,
      ...(c.phone && contacto.telefono ? { telephone: contacto.telefono } : {}),
      areaServed: ['CR', 'US'],
      availableLanguage: ['es', 'en'],
    })),
    // Los perfiles oficiales: con ellos Google une la marca con sus redes
    // y arma el panel de "SoftRent" en las búsquedas por nombre.
    ...(contacto.redes.length ? { sameAs: [...contacto.redes] } : {}),
  }
}

function sitioWeb(locale: Locale) {
  return {
    '@type': 'WebSite',
    '@id': `${absolute(enRuta(locale, '/'))}#website`,
    url: absolute(enRuta(locale, '/')),
    name: SITE_NAME,
    alternateName: ['SoftRent CR', 'softrent.dev'],
    inLanguage: lang(locale),
    publisher: { '@id': ORG_ID },
  }
}

/** Migas de pan: Inicio → ...niveles. */
function migas(locale: Locale, ...niveles: { nombre: string; path: string }[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: [{ nombre: textos[locale].inicio, path: enRuta(locale, '/') }, ...niveles].map((n, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: n.nombre,
      item: absolute(n.path),
    })),
  }
}

function preguntasFrecuentes(path: string, preguntas: PreguntaFrecuente[]) {
  return {
    '@type': 'FAQPage',
    '@id': `${absolute(path)}#preguntas`,
    mainEntity: preguntas.map((p) => ({
      '@type': 'Question',
      name: p.pregunta,
      acceptedAnswer: { '@type': 'Answer', text: p.respuesta },
    })),
  }
}

function servicio(locale: Locale, path: string, nombre: string, descripcion: string, extra: Record<string, unknown> = {}) {
  return {
    '@type': 'Service',
    '@id': `${absolute(path)}#servicio`,
    name: nombre,
    description: descripcion,
    url: absolute(path),
    provider: { '@id': ORG_ID },
    areaServed: { '@type': 'Country', name: 'Costa Rica' },
    availableLanguage: lang(locale),
    ...extra,
  }
}

function lista(path: string, items: { nombre: string; path: string }[]) {
  return {
    '@type': 'ItemList',
    '@id': `${absolute(path)}#lista`,
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.nombre,
      url: absolute(it.path),
    })),
  }
}

/* ------------------------------------------------------------------ */
/* Páginas                                                             */
/* ------------------------------------------------------------------ */

const pub = (name: string) => `src/pages/public/${name}.tsx`

export const categoriaPath = (id: SolucionCategoria) => `/solutions/${id}`
export const industriaPath = (slug: string) => `/industries/${slug}`
export const articuloPath = (slug: string) => `/blog/${slug}`

function paginasDe(locale: Locale): PageSeo[] {
  const t = textos[locale]
  const c = contenido[locale]
  const r = (path: string) => enRuta(locale, path)
  const websiteId = `${absolute(r('/'))}#website`

  const paginasCategoria: PageSeo[] = c.categorias.map((cat) => {
    const d = c.detalle[cat.id]
    const path = r(categoriaPath(cat.id))
    const items = c.soluciones.filter((s) => s.categoria === cat.id)
    return {
      path,
      locale,
      title: d.seoTitulo,
      description: d.seoDescripcion,
      source: pub('SolucionCategoria'),
      card: { etiqueta: `${t.soluciones} · ${cat.titulo}`, titulo: d.h1 },
      jsonLd: [
        servicio(locale, path, d.seoTitulo, d.seoDescripcion, {
          serviceType: cat.titulo,
          hasOfferCatalog: {
            '@type': 'OfferCatalog',
            name: cat.titulo,
            itemListElement: items.map((s) => ({
              '@type': 'Offer',
              itemOffered: { '@type': 'Service', name: s.beneficio, description: s.respuesta },
            })),
          },
        }),
        preguntasFrecuentes(path, d.preguntas),
        migas(locale, { nombre: t.soluciones, path: r('/solutions') }, { nombre: cat.titulo, path }),
      ],
    }
  })

  const paginaIndustria = (i: Industria): PageSeo => {
    const path = r(industriaPath(i.slug))
    return {
      path,
      locale,
      title: i.seoTitulo,
      description: i.seoDescripcion,
      source: pub('Industria'),
      card: { etiqueta: `${t.industrias} · ${i.nombre}`, titulo: i.h1 },
      jsonLd: [
        servicio(locale, path, `SoftRent ${i.nombre}`, i.seoDescripcion, {
          serviceType: t.softwareDe(i.nombre),
          audience: { '@type': 'BusinessAudience', audienceType: i.negocios.join(', ') },
        }),
        preguntasFrecuentes(path, i.preguntas),
        migas(locale, { nombre: t.industrias, path: r('/industries') }, { nombre: i.nombre, path }),
      ],
    }
  }

  const paginaArticulo = (a: Articulo): PageSeo => {
    const path = r(articuloPath(a.slug))
    return {
      path,
      locale,
      title: a.seoTitulo,
      description: a.descripcion,
      source: pub('BlogArticulo'),
      card: { etiqueta: `${t.blog} · ${a.categoria}`, titulo: a.titulo },
      lastmod: a.actualizado,
      article: { published: a.publicado, modified: a.actualizado, section: a.categoria },
      jsonLd: [
        {
          '@type': 'BlogPosting',
          '@id': `${absolute(path)}#articulo`,
          headline: a.titulo,
          description: a.descripcion,
          url: absolute(path),
          mainEntityOfPage: absolute(path),
          // Con hora y zona de Costa Rica: una fecha sola Google la toma
          // como UTC y puede mostrar el día anterior.
          datePublished: `${a.publicado}T08:00:00-06:00`,
          dateModified: `${a.actualizado}T08:00:00-06:00`,
          articleSection: a.categoria,
          wordCount: palabras(a),
          inLanguage: lang(locale),
          image: absolute(cardUrl(path)),
          author: { '@id': ORG_ID },
          publisher: { '@id': ORG_ID },
          isPartOf: { '@id': `${absolute(r('/blog'))}#blog` },
        },
        migas(locale, { nombre: t.blog, path: r('/blog') }, { nombre: a.titulo, path }),
      ],
    }
  }

  const simple = (path: string, p: Pagina, source: string, extra: Partial<PageSeo> = {}): PageSeo => ({
    path: r(path),
    locale,
    title: p.title,
    description: p.description,
    source: pub(source),
    card: p.card,
    ...extra,
  })

  const paginas: PageSeo[] = [
    {
      path: r('/'),
      locale,
      title: t.home.title,
      description: t.home.description,
      card: t.home.card,
      jsonLd: [organizacion(locale), sitioWeb(locale)],
    },
    simple('/solutions', t.solutions, 'Soluciones', {
      jsonLd: [lista(r('/solutions'), c.categorias.map((cat) => ({ nombre: cat.titulo, path: r(categoriaPath(cat.id)) })))],
    }),
    ...paginasCategoria,
    simple('/industries', t.industries, 'Industrias', {
      jsonLd: [lista(r('/industries'), c.industrias.map((i) => ({ nombre: i.nombre, path: r(industriaPath(i.slug)) })))],
    }),
    ...c.industrias.map(paginaIndustria),
    simple('/pricing', t.pricing, 'Precios', { jsonLd: [preguntasFrecuentes(r('/pricing'), c.faq)] }),
    simple('/demos', t.demos, 'Demos'),
    simple('/case-studies', t.cases, 'Casos'),
    simple('/blog', t.blogPage, 'Blog', {
      lastmod: c.articulos[0]?.actualizado,
      jsonLd: [
        {
          '@type': 'Blog',
          '@id': `${absolute(r('/blog'))}#blog`,
          name: t.blogDe,
          url: absolute(r('/blog')),
          inLanguage: lang(locale),
          publisher: { '@id': ORG_ID },
          blogPost: c.articulos.map((a) => ({ '@id': `${absolute(r(articuloPath(a.slug)))}#articulo` })),
        },
        migas(locale, { nombre: t.blog, path: r('/blog') }),
      ],
    }),
    ...c.articulos.map(paginaArticulo),
    simple('/about', t.about, 'Nosotros', {
      jsonLd: [
        {
          '@type': 'AboutPage',
          '@id': `${absolute(r('/about'))}#pagina`,
          url: absolute(r('/about')),
          name: `${t.about.title} | ${SITE_NAME}`,
          inLanguage: lang(locale),
          about: { '@id': ORG_ID },
          isPartOf: { '@id': websiteId },
        },
      ],
    }),
    simple('/contact', t.contact, 'Contacto', {
      jsonLd: [
        {
          '@type': 'ContactPage',
          '@id': `${absolute(r('/contact'))}#pagina`,
          url: absolute(r('/contact')),
          name: `${t.contact.title} | ${SITE_NAME}`,
          inLanguage: lang(locale),
          about: { '@id': ORG_ID },
          isPartOf: { '@id': websiteId },
        },
      ],
    }),
    simple('/get-started', t.start, 'Comenzar'),
    { path: r('/privacy'), locale, ...t.privacy, source: pub('Privacidad') },
    { path: r('/terms'), locale, ...t.terms, source: pub('Terminos') },
    { path: r('/refunds'), locale, ...t.refunds, source: pub('Reembolsos') },
    // Regreso de Stripe Checkout: no es una página para buscadores (fuera
    // del sitemap y de llms.txt, sin canonical ni hreflang).
    { path: r(PAYMENT_RECEIVED_PATH), locale, ...t.paymentReceived, noindex: true, source: pub('PagoRecibido') },
  ]

  // Migas de pan de un nivel en las páginas que no declararon las suyas.
  for (const page of paginas) {
    if (basePath(page.path) === '/' || page.noindex) continue
    if (page.jsonLd?.some((b) => b['@type'] === 'BreadcrumbList')) continue
    page.jsonLd = [...(page.jsonLd ?? []), migas(locale, { nombre: page.title.split(':')[0], path: page.path })]
  }
  return paginas
}

/** Páginas públicas, en el orden del sitemap (las noindex se prerenderizan
 * pero quedan fuera del sitemap y sin migas de pan): primero todas
 * en español y luego todas en inglés. Al agregar una ruta pública en
 * routes.tsx, agregarla aquí también o queda sin título propio, sin
 * prerender y fuera del sitemap (el prerender falla si una página
 * enlaza una ruta que no está aquí). */
export const PUBLIC_PAGES: PageSeo[] = LOCALES.flatMap(paginasDe)

const notFound = (locale: Locale): PageSeo => ({
  path: enRuta(locale, '/404'),
  locale,
  ...textos[locale].notFound,
  noindex: true,
  source: 'src/pages/NotFound.tsx',
})

export const NOT_FOUND: PageSeo = notFound('es')

/* ------------------------------------------------------------------ */
/* Redirecciones de las URL viejas                                     */
/* ------------------------------------------------------------------ */

/** URL vieja (en español) → URL nueva. vercel.json lleva la misma lista
 * como redirecciones permanentes; el prerender verifica que coincidan. */
export const LEGACY_REDIRECTS: { source: string; destination: string }[] = [
  ...Object.entries(LEGACY_PAGES).map(([source, destination]) => ({ source, destination })),
  ...Object.entries(LEGACY_CATEGORIES).map(([viejo, nuevo]) => ({
    source: `/soluciones/${viejo}`,
    destination: categoriaPath(nuevo as SolucionCategoria),
  })),
  ...Object.entries(LEGACY_SOLUTIONS).map(([viejo, nuevo]) => {
    const s = solucionesEs.find((x) => x.id === nuevo)
    if (!s) throw new Error(`legacy.ts: la solución ${nuevo} no existe.`)
    return { source: `/soluciones/${viejo}`, destination: `${categoriaPath(s.categoria)}#${s.id}` }
  }),
  ...Object.entries(LEGACY_INDUSTRIES).map(([viejo, nuevo]) => ({
    source: `/industrias/${viejo}`,
    destination: industriaPath(nuevo),
  })),
  ...Object.entries(LEGACY_ARTICLES).map(([viejo, nuevo]) => ({
    source: `/blog/${viejo}`,
    destination: articuloPath(nuevo),
  })),
  ...Object.entries(LEGACY_PANEL).map(([source, destination]) => ({ source, destination })),
]

const porRuta = new Map(PUBLIC_PAGES.map((p) => [p.path, p]))
const redireccion = new Map(LEGACY_REDIRECTS.map((r) => [r.source, r.destination]))

/** SEO de cualquier ruta del sitio. */
export function seoForPath(pathname: string): PageSeo {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname
  const exacta = porRuta.get(path)
  if (exacta) return exacta
  const destino = redireccion.get(path)
  if (destino) return porRuta.get(destino.split('#')[0]) ?? NOT_FOUND
  if (path === '/app' || path.startsWith('/app/') || path === '/admin' || path.startsWith('/admin/')) {
    return { path, locale: 'es', ...textos.es.panel, noindex: true }
  }
  return notFound(localeOf(path))
}

/** Versión de la misma página en cada idioma (para hreflang). */
export function alternatesFor(page: PageSeo): Record<Locale, string> {
  const base = basePath(page.path)
  return { es: localize(base, 'es'), en: localize(base, 'en') }
}

/* ------------------------------------------------------------------ */
/* <head>                                                              */
/* ------------------------------------------------------------------ */

function fullTitle(page: PageSeo): string {
  return basePath(page.path) === '/' ? page.title : `${page.title} | ${SITE_NAME}`
}

function socialCard(page: PageSeo) {
  // Sin tarjeta propia (legales, 404, panel), la del inicio de su idioma.
  const conTarjeta = page.card ? page : porRuta.get(enRuta(page.locale, '/'))!
  return {
    url: cardUrl(conTarjeta.path),
    type: 'image/png',
    alt: `${conTarjeta.card!.titulo} | ${SITE_NAME}`,
  }
}

export type HeadTag =
  | { tag: 'meta'; key: string; attrs: Record<string, string> }
  | { tag: 'link'; key: string; attrs: Record<string, string> }

/** Etiquetas del <head> de una página, salvo <title> y JSON-LD. Cada una
 * lleva una clave estable para que el cliente la reemplace al navegar. */
export function headTags(page: PageSeo): HeadTag[] {
  const title = fullTitle(page)
  const card = socialCard(page)
  const image = absolute(card.url)
  const otro: Locale = page.locale === 'es' ? 'en' : 'es'
  const meta = (key: string, attrs: Record<string, string>): HeadTag => ({ tag: 'meta', key, attrs })
  const tags: HeadTag[] = [
    meta('description', { name: 'description', content: page.description }),
    meta('robots', {
      name: 'robots',
      content: page.noindex
        ? 'noindex, follow'
        : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
    }),
    meta('og:type', { property: 'og:type', content: page.article ? 'article' : 'website' }),
    meta('og:site_name', { property: 'og:site_name', content: SITE_NAME }),
    meta('og:locale', { property: 'og:locale', content: OG_LOCALE[page.locale] }),
    meta('og:locale:alternate', { property: 'og:locale:alternate', content: OG_LOCALE[otro] }),
    meta('og:title', { property: 'og:title', content: title }),
    meta('og:description', { property: 'og:description', content: page.description }),
    meta('og:image', { property: 'og:image', content: image }),
    meta('og:image:type', { property: 'og:image:type', content: card.type }),
    meta('og:image:width', { property: 'og:image:width', content: String(CARD_SIZE.width) }),
    meta('og:image:height', { property: 'og:image:height', content: String(CARD_SIZE.height) }),
    meta('og:image:alt', { property: 'og:image:alt', content: card.alt }),
    meta('twitter:card', { name: 'twitter:card', content: 'summary_large_image' }),
    meta('twitter:title', { name: 'twitter:title', content: title }),
    meta('twitter:description', { name: 'twitter:description', content: page.description }),
    meta('twitter:image', { name: 'twitter:image', content: image }),
    meta('twitter:image:alt', { name: 'twitter:image:alt', content: card.alt }),
  ]
  if (page.article) {
    const at = (fecha: string) => `${fecha}T08:00:00-06:00`
    tags.push(
      meta('article:published_time', { property: 'article:published_time', content: at(page.article.published) }),
      meta('article:modified_time', { property: 'article:modified_time', content: at(page.article.modified) }),
      meta('article:section', { property: 'article:section', content: page.article.section }),
    )
  }
  // Las páginas noindex no declaran canonical, og:url ni hreflang: no hay
  // versión canónica que promover.
  if (!page.noindex) {
    const alt = alternatesFor(page)
    tags.push(
      meta('og:url', { property: 'og:url', content: absolute(page.path) }),
      { tag: 'link', key: 'canonical', attrs: { rel: 'canonical', href: absolute(page.path) } },
      ...LOCALES.map(
        (l): HeadTag => ({
          tag: 'link',
          key: `hreflang-${l}`,
          attrs: { rel: 'alternate', hreflang: LOCALE_TAG[l], href: absolute(alt[l]) },
        }),
      ),
      { tag: 'link', key: 'hreflang-x', attrs: { rel: 'alternate', hreflang: 'x-default', href: absolute(alt.es) } },
    )
  }
  return tags
}

export function documentTitle(page: PageSeo): string {
  return fullTitle(page)
}

/** JSON-LD listo para un <script>. Escapa <, > y & para que ningún texto
 * pueda cerrar la etiqueta. */
export function jsonLdText(page: PageSeo): string | null {
  if (!page.jsonLd?.length) return null
  const graph = { '@context': 'https://schema.org', '@graph': page.jsonLd }
  return JSON.stringify(graph).replace(/[<>&]/g, (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, '0')}`)
}

/** Atributos HTML escapados, para el prerender. */
function esc(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

/** El bloque <head> de una página como texto, para el HTML estático. */
export function renderHead(page: PageSeo): string {
  const lines = [`<title>${esc(documentTitle(page))}</title>`]
  for (const t of headTags(page)) {
    const attrs = Object.entries(t.attrs)
      .map(([k, v]) => `${k}="${esc(v)}"`)
      .join(' ')
    lines.push(`<${t.tag} data-seo="${t.key}" ${attrs} />`)
  }
  const ld = jsonLdText(page)
  if (ld) lines.push(`<script type="application/ld+json" data-seo="jsonld">${ld}</script>`)
  return lines.join('\n    ')
}

/** Aplica el <head> de una página en el navegador (navegación del cliente). */
export function applyHead(page: PageSeo): void {
  document.documentElement.lang = LOCALE_TAG[page.locale]
  document.title = documentTitle(page)
  const wanted = headTags(page)
  const keys = new Set(wanted.map((t) => t.key))
  for (const el of document.head.querySelectorAll<HTMLElement>('[data-seo]')) {
    const key = el.dataset.seo!
    if (key !== 'jsonld' && !keys.has(key)) el.remove()
  }
  for (const t of wanted) {
    let el = document.head.querySelector<HTMLElement>(`[data-seo="${t.key}"]`)
    if (!el || el.tagName.toLowerCase() !== t.tag) {
      el?.remove()
      el = document.createElement(t.tag)
      el.dataset.seo = t.key
      document.head.appendChild(el)
    }
    for (const [k, v] of Object.entries(t.attrs)) el.setAttribute(k, v)
  }
  const ld = jsonLdText(page)
  let script = document.head.querySelector<HTMLScriptElement>('script[data-seo="jsonld"]')
  if (!ld) {
    script?.remove()
  } else {
    if (!script) {
      script = document.createElement('script')
      script.type = 'application/ld+json'
      script.dataset.seo = 'jsonld'
      document.head.appendChild(script)
    }
    script.textContent = ld
  }
}
