/*
 * Planes que se pagan en línea con Stripe y sus ciclos de cobro.
 *
 * Módulo puro y compartido: lo usan la página /precios (navegador) y
 * src/server (funciones de api/ y scripts). Es el único dueño de estas
 * listas; src/server/billing.ts las importa de aquí. No debe importar nada
 * de src/server, para que ese código no llegue al bundle del navegador.
 */
import type { PlanId } from '../content/types'

export const PAID_PLAN_IDS = ['arranque', 'crecimiento', 'pro'] as const satisfies readonly PlanId[]
export type PaidPlanId = (typeof PAID_PLAN_IDS)[number]

export const CICLOS = ['mensual', 'anual'] as const
export type Ciclo = (typeof CICLOS)[number]

export function isPaidPlanId(value: unknown): value is PaidPlanId {
  return typeof value === 'string' && (PAID_PLAN_IDS as readonly string[]).includes(value)
}

export function isCiclo(value: unknown): value is Ciclo {
  return typeof value === 'string' && (CICLOS as readonly string[]).includes(value)
}
