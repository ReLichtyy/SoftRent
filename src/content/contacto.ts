/*
 * Contacto directo e identidad comercial de SoftRent.
 * Fuente única para el footer, las páginas legales (/terms, /privacy,
 * /refunds, /contact), el chatbot y el JSON-LD de src/seo/site.ts.
 */

export type DatosContacto = {
  /** Marca comercial (DBA) visible en el sitio. */
  marca: string
  /** Nombre legal del titular u operador (se muestra como "SoftRent (operado por …)"). */
  razonSocial: string
  /** Identificación legal o registro mercantil (opcional; vacío = no se publica). */
  identificacionLegal: string
  /** Dirección operativa/comercial del negocio visible en el sitio. */
  direccionFisica: string
  /** Jurisdicción / región general de respaldo. */
  ubicacionGeneral: string
  /** Correo comercial y de diagnóstico. */
  correo: string
  /** Correo dedicado a soporte, facturación, cancelaciones y reembolsos. */
  correoSoporte: string
  /** Número real de WhatsApp en formato internacional sin + (ej. "50688888888"). Vacío = no se muestra. */
  whatsapp: string
  /** Número de WhatsApp legible para mostrar junto al enlace. */
  whatsappLegible: string
  /** Teléfono legible para soporte (ej. "+1 (980) 457-9036"). Vacío = no se muestra. */
  telefono: string
  /** Horario oficial de atención al cliente. */
  horarioAtencion: string
  /** Compromiso de primera respuesta por correo o soporte. */
  tiempoRespuesta: string
  /** Métodos de pago aceptados por SoftRent para suscripciones e implementación. */
  metodosPago: readonly string[]
  /** Perfiles oficiales (URL completas). Van al JSON-LD como sameAs. Vacío = no se declara. */
  redes: readonly string[]
}

export const contacto: DatosContacto = {
  marca: 'SoftRent',
  razonSocial: 'Heymi Calero Jimenez',
  identificacionLegal: '',
  direccionFisica: 'Charlotte, North Carolina',
  ubicacionGeneral: 'San José, Costa Rica',
  correo: 'hola@softrent.dev',
  correoSoporte: 'soporte@softrent.dev',
  whatsapp: '50660255433',
  whatsappLegible: '+506 6025 5433',
  telefono: '+1 (980) 457-9036',
  horarioAtencion: 'Lunes a viernes, 8:00 a. m. a 6:00 p. m. (hora de Costa Rica, UTC-6)',
  tiempoRespuesta: 'Menos de 1 día hábil (máximo 24 horas hábiles)',
  metodosPago: ['Visa', 'Mastercard', 'American Express', 'SINPE Móvil'],
  redes: [],
}

/** Nombre legal a mostrar en registros: razón social si existe, o marca comercial. */
export function nombreLegal(): string {
  return contacto.razonSocial.trim() || contacto.marca
}

/** Etiqueta de titularidad para el pie de página y documentos legales. */
export function titularidadLegal(): string {
  const legal = contacto.razonSocial.trim()
  return legal && legal !== contacto.marca ? `${contacto.marca} (operado por ${legal})` : contacto.marca
}
