import type { DemoId, PreguntaFrecuente, SolucionNicho } from './types'

/*
 * Industrias: fuente única de /industrias y de la página de cada una
 * (/industries/<slug>).
 *
 * Cada industria es la búsqueda de un tipo de negocio ("sistema de citas
 * para barberías", "pedidos por WhatsApp para restaurantes"). Su página
 * junta lo que ya existe: la demo del paquete (demos.ts) y las soluciones
 * de su nicho (soluciones.ts). Aquí va solo el texto propio, y solo
 * afirma lo que dicen la demo y las soluciones de ese nicho.
 */

export type Industria = {
  /** URL de la página (/industries/<slug>). */
  slug: string
  /** Demo del paquete de esta industria (demos.ts). */
  demo: DemoId
  /** Nombre corto, para tarjetas y migas de pan. */
  nombre: string
  /** Nicho de soluciones.ts cuyas soluciones muestra la página. */
  nicho: SolucionNicho
  /** Tarjeta en /industrias. */
  descripcion: string
  ejemplos: string
  /** Negocios concretos, para el JSON-LD (audiencia del servicio). */
  negocios: string[]
  seoTitulo: string
  seoDescripcion: string
  h1: string
  intro: string
  /** Un día del negocio con SoftRent, en pasos. */
  dia: { momento: string; texto: string }[]
  preguntas: PreguntaFrecuente[]
}

export const industrias: Industria[] = [
  {
    slug: 'appointments',
    demo: 'citas',
    nombre: 'Citas',
    nicho: 'reservas',
    descripcion:
      'Agenda en línea, confirmaciones y recordatorios. Su cliente escoge su hora y el sistema cuida el cupo.',
    ejemplos: 'Barberías, salones, clínicas pequeñas y estudios.',
    negocios: ['barberías', 'salones de belleza', 'veterinarias', 'estudios de tatuaje', 'consultorios'],
    seoTitulo: 'Sistema de citas con IA para barberías y salones',
    seoDescripcion:
      'Sistema de reservas con IA para negocios con citas en Costa Rica: agenda en línea y por WhatsApp, recordatorios automáticos y reprogramación sola.',
    h1: 'Un sistema de citas que agenda mientras usted atiende.',
    intro:
      'En un negocio con citas, cada mensaje sin contestar es un espacio vacío en la agenda. SoftRent Citas responde por WhatsApp y en su web, agenda solo en los horarios que de verdad están libres y le recuerda la cita al cliente para que llegue.',
    dia: [
      { momento: '10:48 p. m.', texto: 'Un cliente escribe por WhatsApp. El asistente le ofrece los espacios libres de mañana y deja la cita agendada.' },
      { momento: '8:00 a. m.', texto: 'Usted abre el negocio con la agenda del día lista, sin mensajes pendientes de anoche.' },
      { momento: '11:00 a. m.', texto: 'Un cliente no puede llegar. Responde al recordatorio, el asistente le ofrece otra hora y libera la suya.' },
      { momento: '6:00 p. m.', texto: 'Le pregunta al sistema cómo le fue en el día y le responde con sus propios números.' },
    ],
    preguntas: [
      {
        pregunta: '¿Mis clientes tienen que descargar una aplicación?',
        respuesta: 'No. Agendan por WhatsApp o desde su página web, como ya lo hacen hoy.',
      },
      {
        pregunta: '¿Cuándo se envían los recordatorios?',
        respuesta:
          '24 horas y 2 horas antes de la cita. Si el cliente responde que no puede, el asistente le ofrece otro espacio y libera el anterior.',
      },
      {
        pregunta: '¿Puedo ver la demo antes de decidir?',
        respuesta:
          'Sí. SoftRent Citas tiene una demo pública: puede reservar como cliente, buscar la cita en la agenda del negocio y preguntarle al asistente por los horarios.',
      },
    ],
  },
  {
    slug: 'orders',
    demo: 'pedidos',
    nombre: 'Pedidos',
    nicho: 'pedidos',
    descripcion:
      'El pedido llega por WhatsApp, queda registrado y sale con su comprobante. Sin anotar a mano.',
    ejemplos: 'Restaurantes, sodas y negocios de repuestos.',
    negocios: ['restaurantes', 'sodas', 'negocios de repuestos', 'comercios que venden por WhatsApp'],
    seoTitulo: 'Pedidos por WhatsApp con IA para restaurantes y sodas',
    seoDescripcion:
      'Reciba pedidos por WhatsApp sin anotarlos a mano: la IA toma el pedido, lo confirma, envía las instrucciones de SINPE y lee el comprobante de pago.',
    h1: 'Los pedidos de WhatsApp, anotados, confirmados y cobrados.',
    intro:
      'Cuando los pedidos llegan por chat, alguien tiene que leerlos, anotarlos, sumarlos y cobrarlos, y en las horas de más movimiento algo se pierde. SoftRent Pedidos conversa con el cliente, registra el pedido y deja el cobro listo para revisar.',
    dia: [
      { momento: '11:30 a. m.', texto: 'Entran varios pedidos por WhatsApp al mismo tiempo. El asistente los toma conversando, uno por uno.' },
      { momento: '11:32 a. m.', texto: 'Cada cliente recibe la confirmación de su pedido y las instrucciones de SINPE Móvil.' },
      { momento: '11:40 a. m.', texto: 'Llegan los comprobantes. El sistema los lee y los deja listos para que usted los revise.' },
      { momento: '9:00 p. m.', texto: 'Cierra la caja con un mensaje: el sistema cuadra los pagos y le manda el resumen.' },
    ],
    preguntas: [
      {
        pregunta: '¿El asistente sabe qué productos tengo y a qué precio?',
        respuesta:
          'Sí. Trabaja con su catálogo real. Si un precio cambia, lo cambia una vez y se actualiza en caja y en su página.',
      },
      {
        pregunta: '¿Se recuerda lo que el cliente pide siempre?',
        respuesta: 'Sí. El asistente recuerda lo que cada cliente compra siempre y le toma el pedido conversando.',
      },
      {
        pregunta: '¿Cómo sé que un pago por SINPE es real?',
        respuesta:
          'El sistema lee el comprobante y lo deja listo para revisar. La confirmación final siempre es suya.',
      },
    ],
  },
  {
    slug: 'services',
    demo: 'servicios',
    nombre: 'Servicios',
    nicho: 'servicios',
    descripcion: 'Visitas técnicas con fecha, técnico y estado. Su cliente sabe cuándo lo atienden.',
    ejemplos: 'Talleres, mantenimiento y limpieza.',
    negocios: ['talleres', 'técnicos a domicilio', 'empresas de mantenimiento', 'empresas de limpieza'],
    seoTitulo: 'Software para talleres y servicios técnicos a domicilio',
    seoDescripcion:
      'Visitas con fecha, técnico y estado, cotización aprobada por enlace y comprobante al cierre. Software con IA para talleres y servicios en Costa Rica.',
    h1: 'Cada visita, con su técnico, su fecha y su cobro.',
    intro:
      'En un negocio de servicios, el trabajo se pierde entre llamadas, cotizaciones por chat y facturas que salen tarde. SoftRent Servicios registra cada visita de principio a fin: quién va, cuándo, qué se cotizó y qué falta cobrar.',
    dia: [
      { momento: '8:15 a. m.', texto: 'Un cliente describe el problema por WhatsApp. El asistente arma la cotización desde la conversación.' },
      { momento: '8:30 a. m.', texto: 'El cliente aprueba la cotización desde un enlace y la visita queda con su fecha y su técnico.' },
      { momento: '2:00 p. m.', texto: 'Se cierra la visita y el cliente recibe su comprobante en el momento.' },
      { momento: 'Viernes', texto: 'El sistema le resume la semana en lenguaje claro: visitas hechas, pendientes y cobros por hacer.' },
    ],
    preguntas: [
      {
        pregunta: '¿Cómo sé qué visitas quedan pendientes?',
        respuesta:
          'Cada visita tiene fecha, responsable y estado. Lo ve en el panel o se lo pregunta al sistema por WhatsApp.',
      },
      {
        pregunta: '¿El cliente puede aprobar la cotización sin llamar?',
        respuesta: 'Sí. Recibe un enlace con la cotización y la aprueba desde ahí.',
      },
      {
        pregunta: '¿Cómo se cobran las facturas vencidas?',
        respuesta:
          'El sistema revisa cada día qué facturas vencieron y envía los recordatorios en el momento justo, cada vez más formales.',
      },
    ],
  },
]

export function industriaPorSlug(slug: string | undefined): Industria | undefined {
  return industrias.find((i) => i.slug === slug)
}
