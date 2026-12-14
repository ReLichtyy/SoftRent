/** Respuesta JSON. Los errores llevan `{ error }` con un mensaje en español apto para mostrar. */
export function json(body: unknown, status = 200): Response {
  return Response.json(body, {
    status,
    headers: { 'Cache-Control': 'no-store' },
  })
}

export function jsonError(status: number, error: string): Response {
  return json({ error }, status)
}
