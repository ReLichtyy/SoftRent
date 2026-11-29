import { contacto } from '../../content/contacto'
import { proceso } from '../../content/proceso'
import type { ModuloCore } from '../types'

/*
 * Módulo core del chatbot: SoftRent, proceso, contacto y límites.
 * El proceso y los precios NO viven aquí: se importan de content/
 * (regla 4 de enrutamiento, sección 3.5).
 */

export const coreSoftrent: ModuloCore = {
  id: 'softrent',
  nombre: 'SoftRent',
  queEs:
    'SoftRent diseña e implementa sistemas B2B de reservas, atención por WhatsApp y web, cobros y facturación con IA para negocios de servicios. Lo construimos nosotros en 5 a 15 días hábiles y usted lo controla todo desde el celular.',
  proceso: proceso.map((paso) => ({
    paso: paso.nombre,
    detalle: paso.softrentHace,
  })),
  contacto: {
    correo: contacto.correo,
    ...(contacto.whatsapp ? { whatsapp: contacto.whatsapp } : {}),
  },
  noHace: [
    'Inventar precios, funciones o demos que no estén en el catálogo',
    'Confirmar pagos sin verificación de una persona',
    'Dar diagnósticos médicos, veterinarios o asesoría legal o financiera',
    'Prometer tiempos o resultados que SoftRent no firmó en la propuesta',
  ],
}
