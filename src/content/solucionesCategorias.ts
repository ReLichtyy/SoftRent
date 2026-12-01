import type { PreguntaFrecuente, SolucionCategoria } from './types'

/*
 * Página propia de cada categoría de soluciones (/solutions/<categoría>).
 *
 * Cada categoría es una búsqueda distinta ("sistema de citas por WhatsApp",
 * "cierre de caja diario", "recuperar clientes"): con su propia URL,
 * título y texto puede posicionar por sí sola, en vez de competir como una
 * fila más de /soluciones. Las soluciones que muestra salen de
 * soluciones.ts; aquí va solo lo que es de la categoría.
 *
 * Reglas del texto: lo que diga la página tiene que estar en las
 * soluciones de la categoría. Sin cifras inventadas.
 */

export type CategoriaDetalle = {
  /** <title> sin el sufijo " | SoftRent". Lleva la búsqueda principal. */
  seoTitulo: string
  /** Meta description: 120 a 160 caracteres. */
  seoDescripcion: string
  /** Encabezado visible (h1). */
  h1: string
  /** Párrafo bajo el h1. */
  intro: string
  /** Preguntas propias de la categoría (también van al JSON-LD). */
  preguntas: PreguntaFrecuente[]
}

export const categoriasDetalle: Record<SolucionCategoria, CategoriaDetalle> = {
  scheduling: {
    seoTitulo: 'Agenda de citas con IA por WhatsApp y teléfono',
    seoDescripcion:
      'Agenda en línea que responde de noche, contesta llamadas y reprograma desde el recordatorio. Sistema de citas con IA para negocios de Costa Rica.',
    h1: 'Tu agenda, atendida a cualquier hora.',
    intro:
      'Los mensajes de la noche, las llamadas que entran mientras atiendes y los clientes que no pueden llegar: SoftRent los resuelve solo y deja cada cita en tu agenda, sin que tengas que soltar lo que estás haciendo.',
    preguntas: [
      {
        pregunta: '¿La IA puede agendar en horarios que ya están ocupados?',
        respuesta:
          'No. Solo ofrece los espacios que de verdad están libres en tu agenda, y si un cliente cancela, el espacio vuelve a quedar disponible.',
      },
      {
        pregunta: '¿Qué pasa con las llamadas urgentes?',
        respuesta:
          'La recepcionista de voz responde lo frecuente y agenda, pero si detecta una emergencia te transfiere la llamada. Cada llamada queda grabada y transcrita.',
      },
      {
        pregunta: '¿Los recordatorios se envían solos?',
        respuesta:
          'Sí. Y si el cliente responde que no puede ir, la IA le ofrece otro espacio y libera el anterior, sin que nadie tenga que llamar.',
      },
    ],
  },
  'chat-and-web': {
    seoTitulo: 'Chatbot con IA para WhatsApp y su página web',
    seoDescripcion:
      'Un chat con IA que toma pedidos, agenda y cobra en la misma conversación, en WhatsApp y en su página web, con la información real de su negocio.',
    h1: 'Un chat que no solo contesta: resuelve.',
    intro:
      'La mayoría de chatbots responden lo básico y mandan al cliente a llamar. El de SoftRent conoce tu agenda, tus productos y tus precios: toma el pedido, agenda la cita y cobra, en WhatsApp o en tu página web.',
    preguntas: [
      {
        pregunta: '¿Puede inventar precios o respuestas?',
        respuesta:
          'No. Responde solo con la información de tu negocio. Si no sabe algo, lo dice y le pasa la conversación a una persona.',
      },
      {
        pregunta: '¿Funciona con mi número de WhatsApp actual?',
        respuesta:
          'Sí. Se conecta tu número con WhatsApp Business y tus clientes siguen escribiéndote al mismo número de siempre.',
      },
      {
        pregunta: 'Ya tengo un chatbot, ¿qué cambia?',
        respuesta:
          'El de SoftRent está conectado a tu agenda y a tus cobros: no solo informa, también agenda, reprograma y cobra dentro de la misma conversación.',
      },
    ],
  },
  'payments-and-cash': {
    seoTitulo: 'Cobros automáticos, pagos digitales y cierre de caja',
    seoDescripcion:
      'Recordatorios de pago automáticos, cierre de caja con un mensaje y cada venta conectada a su facturación y contabilidad. Cobros sin perseguir a nadie.',
    h1: 'Cobra a tiempo y cierra la caja sin sumar tiquetes.',
    intro:
      'Facturas vencidas que hay que recordar una por una, pagos digitales y transferencias que hay que cuadrar contra el efectivo y datos que alguien copia a mano entre sistemas. SoftRent se encarga de los tres.',
    preguntas: [
      {
        pregunta: '¿Cómo se recuerda a los clientes que paguen?',
        respuesta:
          'El sistema revisa cada día qué facturas vencieron y envía los recordatorios en el momento justo, cada vez más formales, sin que tengas que escribirlos.',
      },
      {
        pregunta: '¿Se puede cuadrar la caja con los pagos digitales y transferencias?',
        respuesta:
          'Sí. Con un mensaje, el sistema cierra la caja, cuadra los pagos y te manda el resumen del día.',
      },
      {
        pregunta: '¿Se conecta con mi facturación electrónica?',
        respuesta:
          'Por su API, el sistema conecta cada venta con tu facturación, tu contabilidad y tu sitio web, para que nadie copie los datos a mano.',
      },
    ],
  },
  'inventory-and-pricing': {
    seoTitulo: 'Control de inventario y cambio de precios con IA',
    seoDescripcion:
      'Sepa qué producto se acaba antes de que se acabe, deje listo el pedido al proveedor y cambie sus precios en caja y en la web con una sola instrucción.',
    h1: 'Tu inventario te avisa antes de que se acabe.',
    intro:
      'El inventario ya está en el sistema, pero te enteras cuando un cliente pide algo que no hay. Y cambiar precios es ir producto por producto. SoftRent te avisa a tiempo y cambia los precios por ti.',
    preguntas: [
      {
        pregunta: '¿El sistema hace el pedido al proveedor?',
        respuesta:
          'Te lo deja preparado según lo que se vende y lo que queda. Tú lo revisas y decides si se envía.',
      },
      {
        pregunta: '¿Los precios cambian también en la página web?',
        respuesta:
          'Sí. Le dices qué cambiar y el sistema actualiza cada precio en caja y en tu página al mismo tiempo.',
      },
    ],
  },
  'day-to-day': {
    seoTitulo: 'Administre su negocio desde WhatsApp con IA',
    seoDescripcion:
      'Pregúntele a su negocio por WhatsApp y responda con sus propios números: correo ordenado, reportes sin armar y días cerrados sin hacer llamadas.',
    h1: 'Tu negocio, desde el chat que ya usas.',
    intro:
      'Para saber cómo va el negocio hoy tienes que sentarte en la computadora, leer todo el correo y armar reportes. Con SoftRent le preguntas por WhatsApp y te responde con tus propios números.',
    preguntas: [
      {
        pregunta: '¿Qué le puedo preguntar al sistema?',
        respuesta:
          'Lo que está en tus datos: ventas, citas, clientes, cobros pendientes. Te responde con tus propios números, sin que tengas que armar un reporte.',
      },
      {
        pregunta: '¿Qué pasa si un día no puedo abrir?',
        respuesta:
          'Le dices qué día no abres y el sistema avisa a cada cliente, reprograma sus citas y te cuenta cómo quedó.',
      },
      {
        pregunta: '¿El sistema responde correos por mí?',
        respuesta:
          'Te deja la respuesta escrita en tu tono, con el correo ya etiquetado por tipo y prioridad. Tú decides si se envía.',
      },
    ],
  },
  'new-customers': {
    seoTitulo: 'Responda a clientes nuevos en segundos y prospecte con IA',
    seoDescripcion:
      'Cada formulario o anuncio recibe respuesta por WhatsApp en segundos. Prospección con correos personalizados y clips para redes desde un solo video.',
    h1: 'El cliente nuevo no espera: le contestas en segundos.',
    intro:
      'Un cliente que llena tu formulario y recibe respuesta horas después ya se enfrió. SoftRent le escribe en segundos, asigna al vendedor y, para salir a buscar clientes, prepara los correos y el contenido por ti.',
    preguntas: [
      {
        pregunta: '¿Qué tan rápido responde a un formulario nuevo?',
        respuesta:
          'En segundos: cada formulario recibe un WhatsApp, queda guardado con su vendedor asignado por turno y tu equipo recibe el aviso para llamar.',
      },
      {
        pregunta: '¿Los correos de prospección son genéricos?',
        respuesta:
          'No. El sistema investiga cada empresa en su web y su perfil, escribe una primera línea sobre algo real de esa empresa y verifica cada correo antes de enviarlo.',
      },
    ],
  },
  'repeat-customers': {
    seoTitulo: 'Recupere clientes y envíe promociones por WhatsApp',
    seoDescripcion:
      'Encuentre a los clientes que dejaron de venir, reactive a quienes preguntaron y no compraron, y envíe promociones a la persona correcta sin armar listas.',
    h1: 'Los clientes que se fueron, de vuelta.',
    intro:
      'Sabes que hay clientes que dejaron de venir y contactos que preguntaron y nunca compraron, pero no tienes tiempo de escribirle a cada uno. SoftRent los encuentra y les escribe por ti.',
    preguntas: [
      {
        pregunta: '¿Cómo sabe el sistema qué clientes dejaron de venir?',
        respuesta:
          'Revisa cada cuánto compra o agenda cada cliente y detecta a quienes llevan más tiempo de lo normal sin volver.',
      },
      {
        pregunta: '¿Qué pasa con quien no quiere recibir más mensajes?',
        respuesta:
          'El sistema lee cada respuesta y separa a los interesados, a los que tienen dudas y a los que no quieren más mensajes, que dejan de recibirlos.',
      },
    ],
  },
}
