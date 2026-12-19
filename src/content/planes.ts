import type { Plan, PlanId } from './types'

/*
 * Planes y reglas comerciales (sección 1.4 del Notion).
 * Fuente única para /precios, PlanesGrid y el chatbot.
 * Precios fijos en CRC y USD; el primer plan convierte su base USD a CRC.
 */

export const planes: Plan[] = [
  {
    id: 'arranque', nombre: '1 servicio', servicios: 1,
    precioMensual: null, precioUsd: 78,
    paraQuien: 'Una sola cosa, bien resuelta.',
    incluye: ['Elija 1: Web + Chatbot, reservas, cobros o facturación', 'Hasta 500 conversaciones con IA al mes', '1 automatización incluida', 'Soporte por chat y correo'],
    cta: 'Comenzar con 1 servicio', ctaRuta: '/get-started?plan=arranque',
  },
  {
    id: 'crecimiento', nombre: '2 servicios', servicios: 2,
    precioMensual: 64900, precioUsd: 129, destacado: true,
    paraQuien: 'El punto medio de la mayoría de negocios.',
    incluye: ['Elija 2 de los 4 servicios', 'Hasta 1.500 conversaciones con IA al mes', '3 automatizaciones incluidas', 'Resumen semanal del negocio'],
    cta: 'Comenzar con 2 servicios', ctaRuta: '/get-started?plan=crecimiento',
  },
  {
    id: 'pro', nombre: '3 servicios', servicios: 3,
    precioMensual: 129900, precioUsd: 259,
    paraQuien: 'Para negocios con mucho movimiento.',
    incluye: ['Elija 3 de los 4 servicios', 'Hasta 4.000 conversaciones con IA al mes', '6 automatizaciones incluidas', 'Soporte prioritario y ajustes mensuales'],
    cta: 'Comenzar con 3 servicios', ctaRuta: '/get-started?plan=pro',
  },
  {
    id: 'medida',
    nombre: 'A la medida',
    precioMensual: 250000,
    desde: true,
    paraQuien: 'Procesos que no caben en una plantilla.',
    incluye: [
      'Integraciones especiales',
      'Varios departamentos en un mismo sistema',
      'Asistente adaptado a su negocio',
      'Acompañamiento dedicado',
    ],
    cta: 'Conversar con nosotros',
    ctaRuta: '/get-started?plan=medida',
  },
]

export function planPorId(id: PlanId | string): Plan | undefined {
  return planes.find((p) => p.id === id)
}

/** Reglas comerciales y de facturación transparentes. */
export const reglas = {
  iva: 'Los precios publicados se expresan en CRC o USD y no incluyen IVA (13% en Costa Rica cuando corresponda).',
  implementacionUnica:
    'La implementación inicial se paga una sola vez: de ₡90.000 a ₡350.000 CRC (o su equivalente en USD) según el alcance aprobado en su propuesta, con opción de prorrateo en 3 meses.',
  entrega:
    'El plazo habitual de entrega e implementación es de 5 a 15 días hábiles desde el pago del plan (o la aprobación de la propuesta, en proyectos a la medida) y la entrega de los datos del negocio.',
  anual: 'Pago anual: equivale a 10 meses facturados por adelantado (2 meses gratis en todos los planes).',
  pagos:
    'Los planes publicados se pagan en línea con tarjeta de crédito o débito (Visa, Mastercard y American Express) en USD, con pago seguro de Stripe. La implementación y los planes a la medida se pagan con factura, enlace de pago o transferencia bancaria.',
  cancelacion:
    'Puede cancelar su suscripción en cualquier momento antes del siguiente ciclo de cobro sin penalidades; sus datos se exportan y entregan al solicitarlo.',
  addOns: [
    'Automatización adicional',
    'Número de WhatsApp adicional',
    'Usuario adicional',
  ],
} as const

/** Precio mensual equivalente pagando anual (2 meses gratis). */
export function precioAnualMensual(plan: Plan): number | null {
  return plan.precioMensual === null
    ? null
    : Math.round((plan.precioMensual * 10) / 12)
}
