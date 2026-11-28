/*
 * Contacto directo de SoftRent (sección 3.4.11 del Notion).
 * Fuente única para el footer, el chatbot y el flujo Comenzar.
 */

export const contacto = {
  correo: 'hola@softrent.dev',
  correoSoporte: 'soporte@softrent.dev',
  // TODO: número real de WhatsApp de SoftRent (formato wa.me, sin +).
  whatsapp: '50600000000',
  /** Perfiles oficiales (URL completas). Van al JSON-LD como sameAs: con
   * ellos Google une la marca con sus redes. Vacío = no se declara. */
  redes: [] as readonly string[],
} as const
