/*
 * Contacto directo e identidad comercial de SoftRent.
 * Fuente única para el footer, las páginas legales (/terminos, /privacidad,
 * /reembolsos, /contacto), el chatbot y el JSON-LD de src/seo/site.ts.
 *
 * Para completar la verificación de Stripe Business, actualice los campos
 * opcionales (razonSocial, identificacionLegal, direccionFisica, whatsapp
 * y telefono) exactamente como figuren en su entidad registrada.
 */

export type DatosContacto = {
  /** Marca comercial (DBA) visible en el sitio. */
  marca: string
  /** Razón social legal exacta (ej. "SoftRent LLC" o sociedad en CR). Si está vacío se usa `marca`. */
  razonSocial: string
  /** Identificación legal o registro mercantil (opcional, ej. EIN o cédula jurídica si aplica mostrarlo). */
  identificacionLegal: string
  /** Dirección operativa/comercial del negocio (ej. calle, ciudad, estado/provincia, país). */
  direccionFisica: string
  /** Jurisdicción / región principal visible en la ficha de empresa. */
  ubicacionGeneral: string
  /** Correo comercial y de diagnóstico. */
  correo: string
  /** Correo dedicado a soporte, facturación, cancelaciones y reembolsos. */
  correoSoporte: string
  /** Número real de WhatsApp en formato internacional sin + (ej. "50688888888"). Vacío = no se muestra enlace roto. */
  whatsapp: string
  /** Teléfono legible para soporte (ej. "+506 8888-8888"). Vacío = no se muestra. */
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
  razonSocial: '',
  identificacionLegal: '',
  direccionFisica: '',
  ubicacionGeneral: 'San José, Costa Rica',
  correo: 'hola@softrent.dev',
  correoSoporte: 'soporte@softrent.dev',
  whatsapp: '50660255433',
  telefono: '+506 6025 5433',
  horarioAtencion: 'Lunes a viernes, 8:00 a. m. a 6:00 p. m. (hora de Costa Rica, UTC-6)',
  tiempoRespuesta: 'Menos de 1 día hábil (máximo 24 horas hábiles)',
  metodosPago: ['Visa', 'Mastercard', 'American Express', 'SINPE Móvil'],
  redes: [],
}

/** Nombre legal a mostrar en cláusulas y avisos: razón social si existe, o marca comercial. */
export function nombreLegal(): string {
  return contacto.razonSocial.trim() || contacto.marca
}

/** Etiqueta de titularidad para el pie de página y documentos legales. */
export function titularidadLegal(): string {
  const legal = contacto.razonSocial.trim()
  return legal && legal !== contacto.marca ? `${contacto.marca} (operado por ${legal})` : contacto.marca
}
