import type { PreguntaFrecuente } from './types'

/*
 * Preguntas frecuentes (sección 3.4.9 del Notion).
 * Esta es la única fuente: las mismas preguntas alimentan
 * la sección del sitio (/pricing) y el módulo core del chatbot.
 */

export const faq: PreguntaFrecuente[] = [
  {
    pregunta: '¿Hay prueba gratis?',
    respuesta:
      'No. En lugar de una prueba, puede recorrer las demos públicas y hablar con el asistente del sitio. Así ve el producto funcionando antes de decidir.',
  },
  {
    pregunta: '¿Quién configura todo?',
    respuesta:
      'Nosotros. SoftRent no es una app que usted instala y arma sola: conversamos, entendemos su negocio y lo dejamos funcionando.',
  },
  {
    pregunta: '¿Cuánto tarda la implementación?',
    respuesta:
      'Un sistema de citas, pedidos o servicios suele quedar en producción entre 5 y 15 días hábiles desde el pago del plan (o la aprobación de la propuesta, si es a la medida) y la entrega de la información de su negocio. Al arrancar le confirmamos la fecha exacta.',
  },
  {
    pregunta: '¿Cómo se pagan los planes y qué métodos aceptan?',
    respuesta:
      'Los planes de 1, 2 y 3 servicios se contratan en línea desde esta página: paga con tarjeta de crédito o débito (Visa, Mastercard y American Express) en USD, con pago seguro de Stripe, y la suscripción inicia en ese momento. La implementación y los planes a la medida se pagan después de aprobar su propuesta, con factura, enlace de pago o transferencia bancaria.',
  },
  {
    pregunta: '¿Los precios incluyen IVA?',
    respuesta:
      'No. Los precios publicados en CRC y USD no incluyen IVA (13% en Costa Rica cuando corresponda). La implementación única inicial se detalla y aprueba aparte en su propuesta.',
  },
  {
    pregunta: '¿Qué pasa si cancelo o solicito un reembolso?',
    respuesta:
      'Puede cancelar su suscripción en cualquier momento escribiendo a support@softrent.dev antes de su próxima fecha de cobro y conservará acceso hasta el cierre del periodo pagado. Los pagos de implementación se reembolsan al 100% si solicita cancelar antes de iniciar la configuración; todos los plazos y condiciones están detallados en nuestra política de reembolsos.',
    enlace: { texto: 'Ver política de reembolsos', to: '/refunds' },
  },
  {
    pregunta: '¿Puedo usar mi número de WhatsApp actual?',
    respuesta:
      'Sí. Se conecta su número con WhatsApp Business y sus clientes siguen escribiéndole al mismo número de siempre.',
  },
  {
    pregunta: '¿Con qué tipo de negocio trabajan?',
    respuesta:
      'Barberías y salones, veterinarias, estudios de tatuaje, consultorios, talleres y pequeños comercios de servicios que venden o agendan por WhatsApp y web.',
  },
  {
    pregunta: '¿Mis datos y los de mis clientes están seguros?',
    respuesta:
      'Sí. Tratamos los datos bajo la Ley 8968 de protección de datos personales, con respaldos diarios, cifrado en tránsito y accesos por rol. Los datos completos de tarjeta nunca se guardan en nuestros servidores.',
  },
  {
    pregunta: '¿Puedo cambiar de plan después?',
    respuesta:
      'Sí, puede subir o bajar de plan en cualquier momento; el cambio se refleja en la próxima factura.',
  },
  {
    pregunta: '¿Qué pasa si el asistente no sabe responder?',
    respuesta:
      'Lo dice y le pasa el mensaje a una persona. Nunca inventa precios ni funciones que no estén en la información de su negocio.',
  },
]
