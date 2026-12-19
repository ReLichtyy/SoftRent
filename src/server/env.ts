/*
 * Variables de entorno del servidor. Cada función recibe el entorno como
 * parámetro (process.env en api/, un objeto en los tests), así este código
 * no depende de Node ni de Vercel.
 */
export type Env = Record<string, string | undefined>

/** El servidor está mal configurado (variable faltante, precio sin crear en Stripe...). */
export class ConfigError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'ConfigError'
  }
}

/** Falta una variable obligatoria: error de configuración, nunca un valor por defecto. */
export class MissingEnvError extends ConfigError {
  readonly variable: string
  constructor(variable: string) {
    super(`Missing required environment variable ${variable}`)
    this.name = 'MissingEnvError'
    this.variable = variable
  }
}

export function requireEnv(env: Env, name: string): string {
  const value = env[name]?.trim()
  if (!value) throw new MissingEnvError(name)
  return value
}
