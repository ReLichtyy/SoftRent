/*
 * URLs viejas del sitio (en español) y a dónde llevan ahora.
 *
 * Las rutas pasaron a inglés: /precios → /pricing, /soluciones/agenda →
 * /solutions/scheduling, etc. Las URL viejas siguen enlazadas desde
 * afuera y Google las tiene en su índice, así que cada una redirige
 * (301/308) a su equivalente. vercel.json lleva esta misma lista; el
 * prerender verifica que coincidan.
 */

/** Rutas de primer nivel del sitio público. */
export const LEGACY_PAGES: Record<string, string> = {
  '/soluciones': '/solutions',
  '/industrias': '/industries',
  '/precios': '/pricing',
  '/comenzar': '/get-started',
  '/casos': '/case-studies',
  '/nosotros': '/about',
  '/contacto': '/contact',
  '/privacidad': '/privacy',
  '/terminos': '/terms',
  '/reembolsos': '/refunds',
}

/** Categorías de soluciones: id viejo → id nuevo. */
export const LEGACY_CATEGORIES: Record<string, string> = {
  agenda: 'scheduling',
  'chat-y-web': 'chat-and-web',
  'cobros-y-caja': 'payments-and-cash',
  'inventario-y-precios': 'inventory-and-pricing',
  'dia-a-dia': 'day-to-day',
  'clientes-nuevos': 'new-customers',
  'clientes-que-vuelven': 'repeat-customers',
}

/** Soluciones sueltas: id viejo → id nuevo (también es el #ancla). */
export const LEGACY_SOLUTIONS: Record<string, string> = {
  'mensajes-fuera-de-horario': 'after-hours-messages',
  'llamadas-sin-contestar': 'missed-calls',
  'recordatorios-sin-salida': 'unsent-reminders',
  'pedidos-por-chat': 'chat-orders',
  'chatbot-limitado': 'limited-chatbot',
  'agente-web': 'web-agent',
  'correo-desordenado': 'messy-inbox',
  'cobros-atrasados': 'late-payments',
  'herramientas-sueltas': 'disconnected-tools',
  'cierre-de-caja': 'cash-closing',
  'inventario-tarde': 'late-inventory',
  'reportes-sin-conclusion': 'reports-without-answers',
  'precios-uno-por-uno': 'one-by-one-pricing',
  'cerrar-un-dia': 'closing-a-day',
  'atado-a-la-computadora': 'tied-to-the-computer',
  'respuesta-lenta': 'slow-response',
  'clientes-que-no-vuelven': 'customers-who-dont-return',
  'contactos-dormidos': 'dormant-contacts',
  'promociones-a-mano': 'manual-promotions',
  'contenido-sin-tiempo': 'no-time-for-content',
  'prospeccion-en-frio': 'cold-prospecting',
  'ventas-dispersas': 'scattered-sales',
}

/** Industrias: slug viejo → slug nuevo. */
export const LEGACY_INDUSTRIES: Record<string, string> = {
  citas: 'appointments',
  pedidos: 'orders',
  servicios: 'services',
}

/** Artículos del blog: slug viejo → slug nuevo. */
export const LEGACY_ARTICLES: Record<string, string> = {
  'automatizar-reservas-por-whatsapp': 'automate-whatsapp-bookings',
  'reducir-citas-perdidas-con-recordatorios': 'reduce-no-shows-with-reminders',
  'cobrar-con-sinpe-movil-sin-perder-el-control': 'digital-payments-without-losing-control',
  'sinpe-movil-payments-without-losing-control': 'digital-payments-without-losing-control',
}

/** Panel de clientes y de administración (noindex, pero con marcadores). */
export const LEGACY_PANEL: Record<string, string> = {
  '/app/bandeja': '/app/inbox',
  '/app/contactos': '/app/contacts',
  '/app/agenda': '/app/schedule',
  '/app/cobros': '/app/payments',
  '/app/automatizaciones': '/app/automations',
  '/app/asistente': '/app/assistant',
  '/app/ajustes': '/app/settings',
  '/admin/clientes': '/admin/clients',
  '/admin/plantillas': '/admin/templates',
  '/admin/flujos': '/admin/workflows',
  '/admin/consumo': '/admin/usage',
}
