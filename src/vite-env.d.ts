/// <reference types="vite/client" />

/* Variables públicas (prefijo VITE_) que el cliente lee de import.meta.env.
 * Se documentan en .env.example. */
interface ImportMetaEnv {
  /** Enlace al portal de clientes de Stripe. Sin definir, no se muestra el enlace. */
  readonly VITE_STRIPE_PORTAL_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
