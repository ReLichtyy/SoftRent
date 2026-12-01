import { contacto as contactoEs, type DatosContacto } from '../contacto'

/* English version of the readable contact fields. Legal data, emails and
 * phone numbers come from content/contacto.ts (single source). */

export const contacto: DatosContacto = {
  ...contactoEs,
  direccionFisica: 'Charlotte, North Carolina',
  ubicacionGeneral: 'Charlotte, North Carolina',
  horarioAtencion: 'Monday to Friday, 8:00 a.m. to 6:00 p.m. (Costa Rica time, UTC-6)',
  tiempoRespuesta: 'Less than 1 business day (24 business hours at most)',
}

/** "SoftRent (operated by …)" label for the footer and legal pages. */
export function titularidadLegal(): string {
  const legal = contacto.razonSocial.trim()
  return legal && legal !== contacto.marca ? `${contacto.marca} (operated by ${legal})` : contacto.marca
}
