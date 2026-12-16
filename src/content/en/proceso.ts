import { proceso as procesoEs, type PasoProceso } from '../proceso'

/* English version of content/proceso.ts: same steps, translated text. */

const textos: Record<string, Omit<PasoProceso, 'id'>> = {
  diagnostico: {
    nombre: 'Discovery',
    clienteHace: 'You tell us how you work today: how you book, how you get paid, what gets complicated.',
    softrentHace: 'We listen and write a clear brief of what your system needs to do.',
    duracion: 'One conversation',
  },
  propuesta: {
    nombre: 'Proposal',
    clienteHace: 'You receive a proposal with measurable goals and the exact delivery time.',
    softrentHace: 'We define, in writing, what your business will gain and how soon.',
    duracion: 'Within 48 hours',
  },
  implementacion: {
    nombre: 'Implementation',
    clienteHace: 'You send us your services, hours and WhatsApp number.',
    softrentHace: 'We build your system with your real data and get it ready.',
    duracion: 'In days',
  },
  acompanamiento: {
    nombre: 'Ongoing support',
    clienteHace: 'You use the system and tell us what to adjust.',
    softrentHace: 'We keep fine-tuning with you after launch, month after month.',
    duracion: 'Ongoing',
  },
}

export const proceso: PasoProceso[] = procesoEs.map((p) => ({ ...p, ...textos[p.id] }))
