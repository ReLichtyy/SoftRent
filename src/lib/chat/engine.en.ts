import { core, submodulos } from '../../knowledge/en'
import { demoPorId } from '../../content/en/demos'
import { planes } from '../../content/en/planes'
import { faq } from '../../content/en/faq'
import { proceso } from '../../content/en/proceso'
import type { DemoId } from '../../content/types'
import type { AccionChat, RespuestaChat } from './engine'

/*
 * English version of the chatbot router (lib/chat/engine.ts). Same
 * rules: the core module is always loaded; at most one demo submodule;
 * prices always come from content/planes; if it doesn't know, it says
 * so and offers a person. It never makes up features or promises.
 */

export type { AccionChat, RespuestaChat }

/** Quick replies the chat UI recognizes in English. */
export const RESPUESTAS = {
  humano: 'Talk to someone',
  demos: 'See demos',
  precio: 'How much is it?',
  comoFunciona: 'How does it work?',
  siCuenteme: 'Yes, tell me',
  noGracias: 'No, thanks',
  cuentemeCitas: 'Tell me about Appointments',
}

const clavesModulo: Record<DemoId, string[]> = {
  citas: ['appointment', 'booking', 'book', 'schedule', 'calendar', 'barber', 'salon', 'vet', 'tattoo', 'clinic', 'haircut'],
  pedidos: ['order', 'orders', 'restaurant', 'diner', 'shop', 'store', 'sell on whatsapp', 'delivery'],
  servicios: ['service visit', 'repair', 'technician', 'workshop', 'garage', 'quote', 'maintenance', 'on-site'],
}

function normalizar(texto: string): string {
  return texto.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
}

function mencionoModulo(texto: string): DemoId | null {
  const t = normalizar(texto)
  for (const [demo, claves] of Object.entries(clavesModulo)) {
    if (claves.some((clave) => t.includes(clave))) return demo as DemoId
  }
  return null
}

function dinero(monto: number): string {
  return `₡${monto.toLocaleString('en-US')}`
}

function resumenPlanes(): string {
  return planes
    .map((plan) => {
      const precio =
        plan.precioMensual === null
          ? plan.precioUsd !== undefined
            ? `US$${plan.precioUsd}`
            : 'quoted'
          : (plan.desde ? 'from ' : '') + dinero(plan.precioMensual)
      return `${plan.nombre}: ${precio} per month`
    })
    .join('. ')
}

function parecida(texto: string, lista: { pregunta: string; respuesta: string }[]): string | null {
  const t = normalizar(texto)
  let mejor: { puntaje: number; respuesta: string } | null = null
  for (const item of lista) {
    const palabras = normalizar(item.pregunta)
      .split(/\W+/)
      .filter((p) => p.length > 3)
    const puntaje = palabras.filter((p) => t.includes(p)).length
    if (puntaje >= 2 && (!mejor || puntaje > mejor.puntaje)) mejor = { puntaje, respuesta: item.respuesta }
  }
  return mejor?.respuesta ?? null
}

function reglasCore(texto: string): RespuestaChat | null {
  const t = normalizar(texto)

  if (/(price|pricing|cost|how much|plan|plans|rate|monthly|fee)/.test(t)) {
    return {
      texto: `Our plans: ${resumenPlanes()}. Prices do not include VAT and implementation is charged once, depending on your business. Would you like us to prepare a proposal?`,
      acciones: [{ tipo: 'ofrecerLead' }, { tipo: 'quickReplies', opciones: [RESPUESTAS.comoFunciona, RESPUESTAS.humano] }],
    }
  }

  if (/(free trial|free|trial|try|demo)/.test(t)) {
    return {
      texto:
        'We don’t offer a free trial, and here’s why: every system is built with your services and your hours. Instead, you can walk through the live Appointments demo, or ask me anything here.',
      acciones: [{ tipo: 'quickReplies', opciones: [RESPUESTAS.demos, RESPUESTAS.precio] }],
    }
  }

  if (/(how does it work|how it works|process|implementation|how long|steps|timeline)/.test(t)) {
    const linea = proceso.map((paso) => `${paso.nombre}: ${paso.softrentHace}`).join(' ')
    return {
      texto: `Here’s how we work: ${linea} Would you like to start with the discovery step?`,
      acciones: [{ tipo: 'ofrecerLead' }, { tipo: 'quickReplies', opciones: [RESPUESTAS.precio, RESPUESTAS.humano] }],
    }
  }

  if (/(human|person|someone|talk to you|real agent|advisor|sales rep)/.test(t)) {
    return {
      texto:
        'Happy to connect you with a person. You can write to us at hola@softrent.dev and we’ll reply within one business day. If you prefer, leave me your details and we’ll write to you.',
      acciones: [{ tipo: 'handoff' }],
    }
  }

  if (/(refund|money back|cancel|dispute|chargeback)/.test(t)) {
    return {
      texto:
        'You can cancel your subscription at any time before the next billing cycle by writing to soporte@softrent.dev. Approved refunds go back to the same payment method within 5 to 10 business days. All the details are at softrent.dev/en/refunds.',
      acciones: [{ tipo: 'quickReplies', opciones: [RESPUESTAS.precio, RESPUESTAS.humano] }],
    }
  }

  if (/(pay|payment|card|visa|mastercard|amex|sinpe|invoice|currency|dollar|colon)/.test(t)) {
    return {
      texto:
        'We accept credit and debit cards (Visa, Mastercard and American Express) in CRC or USD through invoices and encrypted payment links, plus SINPE Móvil and bank transfer in Costa Rica. Everything is agreed first in your proposal.',
      acciones: [{ tipo: 'ofrecerLead' }, { tipo: 'quickReplies', opciones: [RESPUESTAS.precio, RESPUESTAS.comoFunciona] }],
    }
  }

  if (/(contact|email|phone|your whatsapp)/.test(t)) {
    return {
      texto: `You can write to us at ${core.contacto.correo} for sales or soporte@softrent.dev for support and billing. We reply within one business day.`,
      acciones: [{ tipo: 'quickReplies', opciones: [RESPUESTAS.comoFunciona, RESPUESTAS.demos] }],
    }
  }

  if (/(what is softrent|what do you do|who are you|what is this)/.test(t)) {
    return { texto: core.queEs, acciones: [{ tipo: 'quickReplies', opciones: [RESPUESTAS.precio, RESPUESTAS.demos] }] }
  }

  const faqRespuesta = parecida(texto, faq)
  if (faqRespuesta) {
    return { texto: faqRespuesta, acciones: [{ tipo: 'quickReplies', opciones: [RESPUESTAS.precio, RESPUESTAS.humano] }] }
  }

  return null
}

function reglasSubmodulo(texto: string, modulo: DemoId): RespuestaChat | null {
  const submodulo = submodulos[modulo]
  const t = normalizar(texto)
  const respuesta = parecida(texto, submodulo.preguntasFrecuentes)
  if (respuesta) return { texto: respuesta, acciones: [] }

  if (submodulo.noHace.some((limite) => t.includes(normalizar(limite).split(' ')[0]))) {
    return {
      texto: 'A person from the business needs to confirm that; I’d rather not promise something I don’t control. Should I pass your details to someone at SoftRent?',
      acciones: [{ tipo: 'handoff' }],
    }
  }
  return null
}

export function responder(texto: string, moduloActivo: DemoId | null, mensajesEnviados: number): RespuestaChat {
  const mencion = mencionoModulo(texto)

  if (mencion && mencion !== moduloActivo) {
    const demo = demoPorId(mencion)
    if (demo) {
      const nombre = demo.nombre.replace('SoftRent ', '')
      return {
        texto: `That sounds like ${nombre}. Would you like me to tell you about that demo?`,
        acciones: [
          { tipo: 'sugerirModulo', demo: mencion },
          { tipo: 'quickReplies', opciones: [RESPUESTAS.siCuenteme, RESPUESTAS.noGracias] },
        ],
      }
    }
  }

  const respuesta = (moduloActivo ? reglasSubmodulo(texto, moduloActivo) : null) ?? reglasCore(texto)
  if (respuesta) {
    const interes = /(price|cost|implementation|how long|start|begin|proposal)/.test(normalizar(texto))
    if (interes && mensajesEnviados >= 3) {
      return { ...respuesta, acciones: [...respuesta.acciones, { tipo: 'ofrecerLead' }] }
    }
    return respuesta
  }

  return {
    texto:
      'I don’t know that one, and I’d rather tell you than make something up. Can I help you with pricing, how we work, or connect you with a person?',
    acciones: [{ tipo: 'quickReplies', opciones: [RESPUESTAS.precio, RESPUESTAS.comoFunciona, RESPUESTAS.humano] }],
  }
}

export function activarSubmodulo(demo: DemoId): string | null {
  const dato = demoPorId(demo)
  if (!dato || dato.estado !== 'publicada') return null
  return submodulos[demo].descripcion
}

export function bienvenida(): RespuestaChat {
  return {
    texto: 'Hi! I’m the SoftRent assistant. I can tell you what we do, how much it costs and show you the demos. Where should we start?',
    acciones: [{ tipo: 'quickReplies', opciones: [RESPUESTAS.demos, RESPUESTAS.precio] }],
  }
}

export function nombreDemo(id: DemoId): string {
  return demoPorId(id)?.nombre.replace('SoftRent ', '') ?? id
}

export const avisoPrivacidad =
  'This chat saves the conversation so SoftRent can answer you better. We don’t use your data for anything else.'
