/*
 * Blog: guías para dueños de negocios de servicios en Costa Rica.
 *
 * Fuente única de /blog, de cada artículo (/blog/<slug>), de su JSON-LD
 * (BlogPosting), del sitemap (con <lastmod> real: la fecha de
 * actualizado) y de llms.txt.
 *
 * Reglas:
 *  - Una búsqueda real por artículo, escrita en el título y el h1.
 *  - Sirve aunque el lector nunca contrate SoftRent: primero la guía,
 *    al final cómo lo resuelve SoftRent.
 *  - Nada de cifras o estudios inventados.
 *  - Los enlaces internos se escriben [texto](/ruta); el prerender
 *    verifica que cada ruta exista.
 *  - `actualizado` cambia solo cuando cambia el contenido: es la fecha
 *    que Google lee en el sitemap.
 */

export type BloqueArticulo =
  | { tipo: 'p'; texto: string }
  | { tipo: 'h2'; texto: string }
  | { tipo: 'lista'; items: string[]; ordenada?: boolean }
  | { tipo: 'nota'; texto: string }

export type Articulo = {
  slug: string
  /** h1 del artículo. */
  titulo: string
  /** <title>: la búsqueda, en menos de 60 caracteres con el sufijo. */
  seoTitulo: string
  /** Meta description y resumen en /blog: 120 a 160 caracteres. */
  descripcion: string
  /** AAAA-MM-DD */
  publicado: string
  /** AAAA-MM-DD */
  actualizado: string
  /** Tema, para la etiqueta en la tarjeta y articleSection. */
  categoria: string
  cuerpo: BloqueArticulo[]
}

export const articulos: Articulo[] = [
  {
    slug: 'automate-whatsapp-bookings',
    seoTitulo: 'Automatizar las reservas por WhatsApp: guía práctica',
    titulo: 'Cómo automatizar las reservas por WhatsApp sin perder el trato personal',
    descripcion:
      'Guía práctica para negocios con citas en Costa Rica: qué automatizar en las reservas por WhatsApp, qué dejar en manos de una persona y cómo empezar.',
    publicado: '2026-11-28',
    actualizado: '2026-11-28',
    categoria: 'Reservas',
    cuerpo: [
      {
        tipo: 'p',
        texto:
          'En Costa Rica, buena parte de los clientes de una barbería, un salón o una veterinaria no llaman: escriben por WhatsApp. Es cómodo para ellos, pero para el negocio significa una conversación por cada cita, muchas veces a deshoras y casi siempre mientras se está atendiendo a otra persona.',
      },
      {
        tipo: 'p',
        texto:
          'Automatizar las reservas no es reemplazar el trato personal. Es quitarle al dueño las partes repetitivas de cada conversación para que su tiempo vaya a lo que sí necesita una persona.',
      },
      { tipo: 'h2', texto: 'Qué partes de una reserva se repiten siempre' },
      {
        tipo: 'p',
        texto:
          'Si revisa los chats de una semana, casi todas las conversaciones de reserva tienen la misma forma:',
      },
      {
        tipo: 'lista',
        ordenada: true,
        items: [
          'El cliente pregunta si hay espacio en un día u hora.',
          'Alguien revisa la agenda y ofrece opciones.',
          'El cliente escoge y da su nombre o el de su mascota.',
          'Alguien anota la cita y confirma.',
          'Un día antes, alguien recuerda la cita, y si el cliente no puede, se repite todo.',
        ],
      },
      {
        tipo: 'p',
        texto:
          'Ninguno de esos pasos necesita criterio: necesita saber qué espacios están libres. Eso es exactamente lo que un sistema puede hacer bien, a cualquier hora y sin equivocarse de día.',
      },
      { tipo: 'h2', texto: 'Qué conviene automatizar' },
      {
        tipo: 'lista',
        items: [
          'Responder si hay espacio, con los horarios que de verdad están libres.',
          'Tomar los datos del cliente y dejar la cita en la agenda.',
          'Confirmar la cita por escrito, para que no haya dudas sobre la hora.',
          'Enviar recordatorios antes de la cita.',
          'Ofrecer otra hora cuando el cliente avisa que no puede, y liberar la anterior.',
          'Responder las preguntas frecuentes: precios, dirección, horario, formas de pago.',
        ],
      },
      { tipo: 'h2', texto: 'Qué debe seguir en manos de una persona' },
      {
        tipo: 'p',
        texto:
          'Un buen sistema sabe cuándo no responder. Las quejas, los casos delicados (una mascota enferma, un cliente molesto) y cualquier pregunta que no esté en la información del negocio deben pasar a una persona. La regla es simple: si el asistente no sabe algo con certeza, lo dice y avisa al dueño. Nunca debe inventar un precio ni prometer un servicio que el negocio no ofrece.',
      },
      {
        tipo: 'nota',
        texto:
          'Una buena prueba antes de contratar cualquier sistema: pregúntele algo que su negocio no hace. Si inventa una respuesta en lugar de decir que no sabe, no está listo para hablar con sus clientes.',
      },
      { tipo: 'h2', texto: 'Use su mismo número de WhatsApp' },
      {
        tipo: 'p',
        texto:
          'Sus clientes ya tienen guardado su número. Cambiarlo significa perder a quienes no se enteran del cambio. Con WhatsApp Business se puede conectar el número que ya usa, de modo que sus clientes siguen escribiendo al mismo lugar de siempre.',
      },
      { tipo: 'h2', texto: 'Cómo empezar en una semana' },
      {
        tipo: 'lista',
        ordenada: true,
        items: [
          'Escriba sus servicios, la duración de cada uno y su precio.',
          'Defina su horario real, incluidos los descansos y los días que no abre.',
          'Junte las diez preguntas que más le hacen por chat, con su respuesta.',
          'Decida qué casos deben llegarle siempre a usted.',
          'Pruebe el sistema haciéndose pasar por cliente antes de activarlo.',
        ],
      },
      { tipo: 'h2', texto: 'Cómo lo resuelve SoftRent' },
      {
        tipo: 'p',
        texto:
          'SoftRent Citas responde por WhatsApp y en su web, agenda solo en los espacios libres, envía los recordatorios y reprograma cuando el cliente no puede. Nosotros lo configuramos con la información de su negocio. Puede probar la [demo pública](/demos) o ver todas las [soluciones de agenda](/solutions/scheduling).',
      },
    ],
  },
  {
    slug: 'reduce-no-shows-with-reminders',
    seoTitulo: 'Cómo reducir las citas perdidas con recordatorios',
    titulo: 'Cómo reducir las citas perdidas con recordatorios automáticos',
    descripcion:
      'Por qué los clientes faltan a sus citas y cómo evitarlo: cuándo enviar los recordatorios, qué decirles y cómo reprogramar sin tener que hacer llamadas.',
    publicado: '2026-11-28',
    actualizado: '2026-11-28',
    categoria: 'Reservas',
    cuerpo: [
      {
        tipo: 'p',
        texto:
          'Una cita perdida cuesta dos veces: el ingreso de ese espacio y el de otro cliente que pudo haberlo usado. En negocios pequeños, donde la agenda es el producto, unas pocas ausencias por semana se notan a fin de mes.',
      },
      { tipo: 'h2', texto: 'Por qué los clientes faltan' },
      { tipo: 'p', texto: 'Pocas veces es mala intención. Las razones más comunes son tres:' },
      {
        tipo: 'lista',
        items: [
          'Se les olvidó: la cita se agendó hace días o semanas.',
          'Les surgió algo y avisar les da pena o les toma trabajo.',
          'No están seguros de la hora o del lugar y no quieren preguntar otra vez.',
        ],
      },
      {
        tipo: 'p',
        texto:
          'Las tres se resuelven con lo mismo: un mensaje a tiempo que haga muy fácil confirmar, o muy fácil cambiar la cita.',
      },
      { tipo: 'h2', texto: 'Cuándo enviar los recordatorios' },
      {
        tipo: 'p',
        texto:
          'Funcionan bien dos momentos: uno el día anterior, para que el cliente pueda reorganizarse, y otro unas horas antes, como último aviso. Con un solo recordatorio muy temprano el cliente lo olvida, y con uno solo muy tarde ya no hay tiempo de llenar el espacio.',
      },
      { tipo: 'h2', texto: 'Qué debe decir un buen recordatorio' },
      {
        tipo: 'lista',
        items: [
          'El nombre del cliente y el servicio.',
          'El día y la hora exactos, sin abreviaturas que se presten a confusión.',
          'La dirección o un enlace al mapa.',
          'Cómo confirmar con una sola respuesta.',
          'Cómo cambiar la cita sin tener que llamar.',
        ],
      },
      {
        tipo: 'nota',
        texto:
          'El punto más importante es el último. Si cambiar una cita requiere llamar en horario de oficina, el cliente que no puede ir simplemente no llega.',
      },
      { tipo: 'h2', texto: 'El paso que casi nadie automatiza: reprogramar' },
      {
        tipo: 'p',
        texto:
          'Muchos sistemas envían el recordatorio, pero cuando el cliente responde "no puedo", la conversación vuelve a quedar en manos del dueño. Ahí se pierde el valor del recordatorio. Lo ideal es que, en la misma conversación, el cliente reciba otros horarios libres, escoja uno y el espacio anterior quede disponible para otra persona.',
      },
      { tipo: 'h2', texto: 'Cómo medir si funciona' },
      {
        tipo: 'p',
        texto:
          'Antes de activar los recordatorios, cuente durante dos semanas cuántas citas se pierden sin aviso. Después de activarlos, haga la misma cuenta. Mida también cuántas citas se reprogramaron: cada una es un espacio que antes se habría perdido.',
      },
      { tipo: 'h2', texto: 'Cómo lo resuelve SoftRent' },
      {
        tipo: 'p',
        texto:
          'SoftRent Citas envía los recordatorios 24 horas y 2 horas antes de cada cita. Si el cliente responde que no puede ir, el asistente le ofrece otro espacio y libera el anterior, sin llamadas. Vea cómo funciona en la página de [agenda](/solutions/scheduling) o en la de [negocios con citas](/industries/appointments).',
      },
    ],
  },
  {
    slug: 'digital-payments-without-losing-control',
    seoTitulo: 'Cobrar pagos digitales sin perder el control',
    titulo: 'Cobrar pagos digitales y transferencias sin perder el control: guía para negocios',
    descripcion:
      'Cómo ordenar los cobros con tarjeta, enlaces de pago y transferencias en su negocio: qué pedir en cada pago, cómo verificarlo y cómo cuadrar la caja al final del día.',
    publicado: '2026-11-28',
    actualizado: '2026-11-28',
    categoria: 'Cobros',
    cuerpo: [
      {
        tipo: 'p',
        texto:
          'Los enlaces de pago y las transferencias digitales se volvieron una de las formas más cómodas para que los clientes paguen desde el celular. Para el negocio, en cambio, cada pago es un mensaje más que hay que revisar, relacionar con un pedido o una cita y sumar al final del día.',
      },
      {
        tipo: 'p',
        texto:
          'El problema no es el medio de pago. Es cobrar sin un proceso: transferencias que llegan sin referencia, comprobantes que nadie revisa contra la cuenta y una caja que no cuadra.',
      },
      { tipo: 'h2', texto: 'Pida siempre una referencia' },
      {
        tipo: 'p',
        texto:
          'Cuando envíe el enlace o los datos para pagar, indique qué escribir en la descripción: el número de pedido, el nombre del cliente o la fecha de la cita. Sin referencia, un pago de un monto común puede corresponder a cualquiera.',
      },
      { tipo: 'h2', texto: 'Verifique en su cuenta, no en la captura' },
      {
        tipo: 'p',
        texto:
          'Una captura de pantalla es fácil de reenviar o de modificar. La única confirmación real es ver el ingreso en su pasarela de pagos o el estado de cuenta de su banco. Si su volumen es bajo, revíselo pago por pago; si es alto, defina dos o tres momentos fijos del día para conciliar.',
      },
      {
        tipo: 'nota',
        texto:
          'Una regla sencilla para el equipo: un pedido no se entrega ni una cita se confirma como pagada hasta que el ingreso aparece en la cuenta.',
      },
      { tipo: 'h2', texto: 'Lleve un registro de cada pago' },
      { tipo: 'p', texto: 'Para cada pago, anote al menos:' },
      {
        tipo: 'lista',
        items: [
          'Fecha y hora.',
          'Monto.',
          'Nombre de quien pagó.',
          'Pedido, cita o factura al que corresponde.',
          'Quién lo verificó en la cuenta.',
        ],
      },
      {
        tipo: 'p',
        texto:
          'Con ese registro, cualquier duda de un cliente ("yo ya le pagué") se resuelve en segundos, y el cierre del día deja de depender de la memoria de alguien.',
      },
      { tipo: 'h2', texto: 'Cuadre la caja todos los días' },
      {
        tipo: 'p',
        texto:
          'Al cerrar, separe lo cobrado en efectivo, por tarjeta y por transferencia bancaria, y compárelo con lo vendido. Si la diferencia se revisa el mismo día, se encuentra; si se deja para fin de mes, se pierde.',
      },
      { tipo: 'h2', texto: 'No olvide la factura' },
      {
        tipo: 'p',
        texto:
          'Un pago digital o por transferencia sigue siendo una venta. Si su negocio emite facturación electrónica, cada cobro debe tener su comprobante. Conectar el registro de pagos con la facturación evita copiar los datos a mano y olvidar comprobantes.',
      },
      { tipo: 'h2', texto: 'Cómo lo resuelve SoftRent' },
      {
        tipo: 'p',
        texto:
          'En SoftRent, el asistente envía el enlace o las instrucciones de pago, lee el comprobante y lo deja listo para revisar. Al final del día, cierra la caja con un mensaje y le manda el resumen. Vea las [soluciones de cobros y caja](/solutions/payments-and-cash) o la página de [negocios de pedidos](/industries/orders).',
      },
    ],
  },
]

/** Del más reciente al más antiguo. */
export const articulosOrdenados = [...articulos].sort((a, b) =>
  b.publicado.localeCompare(a.publicado),
)

export function articuloPorSlug(slug: string | undefined): Articulo | undefined {
  return articulos.find((a) => a.slug === slug)
}

function textos(articulo: Articulo): string[] {
  return articulo.cuerpo.flatMap((b) => (b.tipo === 'lista' ? b.items : [b.texto]))
}

/** Texto sin la marca de los enlaces. */
export function textoPlano(texto: string): string {
  return texto.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
}

/** Palabras del cuerpo (JSON-LD wordCount y minutos de lectura). */
export function palabras(articulo: Articulo): number {
  return textoPlano(textos(articulo).join(' ')).split(/\s+/).filter(Boolean).length
}

/** Minutos de lectura a 200 palabras por minuto, mínimo 1. */
export function minutosDeLectura(articulo: Articulo): number {
  return Math.max(1, Math.round(palabras(articulo) / 200))
}

/** Rutas internas que enlaza un artículo (el prerender las verifica). */
export function enlacesInternos(articulo: Articulo): string[] {
  return textos(articulo).flatMap((t) => [...t.matchAll(/\]\((\/[^)]*)\)/g)].map((m) => m[1]))
}

/** "28 de noviembre de 2026", sin depender de la zona horaria. */
export function fechaLarga(iso: string): string {
  const meses = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']
  const [a, m, d] = iso.split('-').map(Number)
  return `${d} de ${meses[m - 1]} de ${a}`
}
