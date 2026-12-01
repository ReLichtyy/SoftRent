import { useState, type ReactNode } from 'react'
import { Check, FilePdf, PaperPlaneTilt } from '@phosphor-icons/react'
import { useLocale } from '../../i18n/useLocale'

/* Vistas de ejemplo de las funciones de la página principal: cada una es
 * una conversación corta, como la que tendría el cliente o el dueño.
 * Cada vista lleva su texto en español y en inglés. */

type Lado = 'cliente' | 'asistente'
type Linea = [Lado, ReactNode]

function Chat({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <>
      <strong>{titulo}</strong>
      <div className="hb-chat">{children}</div>
    </>
  )
}

function Burbuja({ de, children }: { de: Lado; children: ReactNode }) {
  return <div className={`hb-bubble hb-${de}`}>{children}</div>
}

function Conversacion({ titulo, lineas }: { titulo: string; lineas: Linea[] }) {
  return (
    <Chat titulo={titulo}>
      {lineas.map(([de, texto], i) => (
        <Burbuja key={i} de={de}>
          {texto}
        </Burbuja>
      ))}
    </Chat>
  )
}

export function ReservaPreview() {
  const en = useLocale() === 'en'
  return en ? (
    <Conversacion
      titulo="Booking by chat"
      lineas={[
        ['cliente', 'Hi, do you have an opening tomorrow morning?'],
        ['asistente', 'Yes: 9:00 or 10:30. Which one should I book for you?'],
        ['cliente', '10:30, please.'],
        ['asistente', 'Done, you’re booked tomorrow at 10:30. I’ll message you beforehand as a reminder.'],
      ]}
    />
  ) : (
    <Conversacion
      titulo="Reserva por chat"
      lineas={[
        ['cliente', 'Hola, ¿tienen espacio mañana en la mañana?'],
        ['asistente', 'Sí: a las 9:00 o a las 10:30. ¿Cuál te reservo?'],
        ['cliente', 'A las 10:30, por favor.'],
        ['asistente', 'Listo, quedaste agendado mañana a las 10:30. Te escribo antes para recordártelo.'],
      ]}
    />
  )
}

export function ReprogramarPreview() {
  const en = useLocale() === 'en'
  return en ? (
    <Conversacion
      titulo="Appointment change"
      lineas={[
        ['asistente', 'Hi Marco, a reminder of your appointment on Wednesday at 16:00.'],
        ['cliente', 'I can’t make it tomorrow, is there another day?'],
        ['asistente', 'I have Thursday at 16:00. Should I move it?'],
        ['cliente', 'Yes, thanks.'],
        ['asistente', 'Done. You’re set for Thursday at 16:00 and I freed up the previous slot.'],
      ]}
    />
  ) : (
    <Conversacion
      titulo="Cambio de cita"
      lineas={[
        ['asistente', 'Hola Marco, te recordamos tu cita del miércoles a las 16:00.'],
        ['cliente', 'Mañana no puedo, ¿hay otro día?'],
        ['asistente', 'Tengo el jueves a las 16:00. ¿Te la cambio?'],
        ['cliente', 'Sí, gracias.'],
        ['asistente', 'Hecho. Quedó el jueves a las 16:00 y liberé el espacio anterior.'],
      ]}
    />
  )
}

const CLIENTES_SIN_VOLVER = [
  { nombre: 'Marco', semanas: 9 },
  { nombre: 'Sofía', semanas: 10 },
  { nombre: 'Elena', semanas: 12 },
]

const textosClientes = {
  es: {
    titulo: 'Clientes sin volver',
    pregunta: '¿Qué clientes llevan tiempo sin volver?',
    respuesta: 'Estos llevan más de 8 semanas sin visita:',
    semanas: 'semanas',
    pide: 'Escríbeles un recordatorio.',
    listo: 'Listo, les escribí por WhatsApp a los 3.',
    enviado: 'Recordatorio enviado',
    enviar: 'Enviar recordatorio a los 3',
  },
  en: {
    titulo: 'Customers who haven’t returned',
    pregunta: 'Which customers haven’t been back in a while?',
    respuesta: 'These haven’t visited in more than 8 weeks:',
    semanas: 'weeks',
    pide: 'Send them a reminder.',
    listo: 'Done, I messaged all 3 on WhatsApp.',
    enviado: 'Reminder sent',
    enviar: 'Send a reminder to all 3',
  },
}

export function ClientesPreview() {
  const t = textosClientes[useLocale()]
  const [enviado, setEnviado] = useState(false)

  return (
    <Chat titulo={t.titulo}>
      <Burbuja de="cliente">{t.pregunta}</Burbuja>
      <Burbuja de="asistente">
        {t.respuesta}
        <ul className="hb-bubble-list">
          {CLIENTES_SIN_VOLVER.map((c) => (
            <li key={c.nombre}>
              <span>{c.nombre}</span>
              <small>
                {c.semanas} {t.semanas}
              </small>
            </li>
          ))}
        </ul>
      </Burbuja>
      {enviado && (
        <>
          <Burbuja de="cliente">{t.pide}</Burbuja>
          <Burbuja de="asistente">{t.listo}</Burbuja>
        </>
      )}
      <button
        type="button"
        className="hb-chat-action"
        data-sent={enviado}
        disabled={enviado}
        onClick={() => setEnviado(true)}
        aria-live="polite"
      >
        {enviado ? (
          <>
            <Check size={14} weight="bold" aria-hidden="true" />
            {t.enviado}
          </>
        ) : (
          <>
            <PaperPlaneTilt size={14} weight="fill" aria-hidden="true" />
            {t.enviar}
          </>
        )}
      </button>
    </Chat>
  )
}

export function PedidoPreview() {
  const en = useLocale() === 'en'
  const filas = en
    ? [['Milk 1 L × 2', '₡2,210'], ['Rice 1 kg × 1', '₡1,450'], ['Coffee 500 g × 1', '₡3,190']]
    : [['Leche 1 L × 2', '₡2.210'], ['Arroz 1 kg × 1', '₡1.450'], ['Café 500 g × 1', '₡3.190']]
  return (
    <Chat titulo={en ? 'WhatsApp order' : 'Pedido por WhatsApp'}>
      <Burbuja de="cliente">
        {en ? 'I want 2 milks, 1 rice and 1 coffee for pickup at 17:00.' : 'Quiero 2 leches, 1 arroz y 1 café para recoger a las 17:00.'}
      </Burbuja>
      <Burbuja de="asistente">
        {en ? 'Got it:' : 'Anotado:'}
        <ul className="hb-bubble-list">
          {filas.map(([producto, monto]) => (
            <li key={producto}>
              <span>{producto}</span>
              <small>{monto}</small>
            </li>
          ))}
          <li className="hb-bubble-total">
            <span>Total</span>
            <small>{en ? '₡6,850' : '₡6.850'}</small>
          </li>
        </ul>
        {en ? 'Paying by card link?' : '¿Pagas con enlace de tarjeta?'}
      </Burbuja>
      <Burbuja de="cliente">{en ? 'Yes.' : 'Sí.'}</Burbuja>
      <Burbuja de="asistente">
        {en ? 'I sent you the payment link. Your order will be ready at 17:00.' : 'Te envié el enlace de pago. Tu pedido queda listo a las 17:00.'}
      </Burbuja>
    </Chat>
  )
}

export function ComprobantePreview() {
  const en = useLocale() === 'en'
  return (
    <Chat titulo={en ? 'Receipt' : 'Comprobante'}>
      <Burbuja de="asistente">
        {en ? 'Your service is complete. Here is your receipt.' : 'Tu servicio quedó completado. Aquí está tu comprobante.'}
      </Burbuja>
      <Burbuja de="asistente">
        <span className="hb-chip">
          <FilePdf size={16} aria-hidden="true" />
          {en ? 'Receipt · PDF' : 'Comprobante · PDF'}
        </span>
      </Burbuja>
      <Burbuja de="asistente">{en ? 'I also sent it by email and WhatsApp.' : 'Te lo envié también por correo y WhatsApp.'}</Burbuja>
      <Burbuja de="cliente">{en ? 'Got it, thanks.' : 'Recibido, gracias.'}</Burbuja>
    </Chat>
  )
}

const PASOS_CIERRE = {
  es: ['Ventas del día sumadas', 'Efectivo, tarjeta y transferencias separados', 'Pagos cruzados con sus ventas'],
  en: ['Day’s sales added up', 'Cash, card and transfers separated', 'Payments matched to their sales'],
}

export function CierrePreview() {
  const locale = useLocale()
  const en = locale === 'en'
  return (
    <Chat titulo={en ? 'End of day' : 'Cierre del día'}>
      <Burbuja de="cliente">{en ? 'Close today’s register and send me the summary.' : 'Cierra la caja de hoy y envíame el resumen.'}</Burbuja>
      <Burbuja de="asistente">
        {en ? 'Done, here’s what I did:' : 'Listo, esto hice:'}
        <ul className="hb-bubble-list hb-bubble-steps">
          {PASOS_CIERRE[locale].map((paso) => (
            <li key={paso}>
              <Check size={13} weight="bold" aria-hidden="true" />
              {paso}
            </li>
          ))}
        </ul>
        {en ? 'I’m sending you the summary on WhatsApp.' : 'Te mando el resumen por WhatsApp.'}
      </Burbuja>
    </Chat>
  )
}
