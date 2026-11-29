import { Container } from '../../components/layout/Container'
import { Section } from '../../components/layout/Section'
import { Card } from '../../components/ui/Card'
import { LinkButton } from '../../components/ui/LinkButton'
import { contacto, titularidadLegal } from '../../content/contacto'
import { PageIntro } from '../shared'

export function Reembolsos() {
  return (
    <Section className="py-16 sm:py-24">
      <Container className="max-w-2xl space-y-8">
        <PageIntro
          title="Política de reembolsos y cancelaciones"
          description="Reglas claras sobre devoluciones, cancelación de suscripciones, plazos de entrega y resolución de cobros en disputa."
        />

        <p className="text-xs text-ink-muted">
          Última actualización: noviembre de 2026 · Titular del servicio: {titularidadLegal()}
        </p>

        <div className="space-y-6 text-sm leading-relaxed text-ink-muted">
          <div id="suscripciones">
            <h2 className="text-heading-md text-ink">1. Suscripciones mensuales</h2>
            <p className="mt-2">
              Las suscripciones mensuales se cobran por adelantado al inicio de cada ciclo de
              30 días. Puede cancelar en cualquier momento antes de su próxima fecha de cobro y no
              se generarán cargos futuros; su sistema seguirá activo hasta finalizar el periodo ya
              pagado.
            </p>
            <p className="mt-2">
              Si ocurre un cobro duplicado, un cargo procesado por error después de solicitar la
              cancelación, o una interrupción atribuible a SoftRent que impida usar el servicio
              contratado, puede solicitar un reembolso completo dentro de los 14 días calendario
              posteriores al cobro.
            </p>
          </div>

          <div id="planes-anuales">
            <h2 className="text-heading-md text-ink">2. Suscripciones anuales</h2>
            <p className="mt-2">
              Los planes anuales se facturan por adelantado con el equivalente a 10 meses (2 meses
              gratis). Si decide cancelar durante los primeros 14 días calendario desde la
              activación del plan anual, puede solicitar la devolución del 100% del pago de la
              suscripción.
            </p>
            <p className="mt-2">
              Después de los primeros 14 días, si cancela anticipadamente, puede elegir mantener el
              servicio activo hasta terminar el año pagado o solicitar un reembolso proporcional de
              los meses completos no utilizados, recalculando los meses ya consumidos a la tarifa
              mensual estándar vigente.
            </p>
          </div>

          <div id="implementacion">
            <h2 className="text-heading-md text-ink">3. Implementación inicial y servicios a la medida</h2>
            <p className="mt-2">
              La implementación inicial es un servicio profesional de diseño, configuración e
              integración con entrega habitual entre 5 y 15 días hábiles según el alcance aprobado
              en su propuesta:
            </p>
            <ul className="mt-2 list-disc space-y-1.5 pl-5">
              <li>
                <strong className="font-medium text-ink">Antes de iniciar el trabajo:</strong>{' '}
                reembolso del 100% si solicita cancelar antes de que comience la configuración.
              </li>
              <li>
                <strong className="font-medium text-ink">Durante la implementación:</strong> si
                cancela antes de la entrega final, se devuelve el saldo proporcional al trabajo aún
                no ejecutado según los hitos de su propuesta.
              </li>
              <li>
                <strong className="font-medium text-ink">Garantía de alcance:</strong> si el
                sistema entregado no cumple las metas concretas firmadas en la propuesta, lo
                corregimos sin costo adicional o acordamos el reembolso correspondiente al alcance
                incumplido.
              </li>
            </ul>
          </div>

          <div id="como-cancelar">
            <h2 className="text-heading-md text-ink">4. Cómo cancelar o pedir un reembolso</h2>
            <p className="mt-2">
              Para cancelar una suscripción o solicitar un reembolso, siga estos pasos:
            </p>
            <ol className="mt-2 list-decimal space-y-1.5 pl-5">
              <li>
                Escriba a{' '}
                <a
                  href={`mailto:${contacto.correoSoporte}`}
                  className="text-ink underline underline-offset-4 hover:text-accent-text"
                >
                  {contacto.correoSoporte}
                </a>{' '}
                con el asunto «Cancelación» o «Solicitud de reembolso».
              </li>
              <li>
                Indique el nombre de su negocio, el correo asociado a la cuenta, el número de
                factura o fecha del cobro y el motivo de la solicitud.
              </li>
              <li>
                Confirmamos la recepción y le damos respuesta en un máximo de 2 días hábiles.
              </li>
            </ol>
          </div>

          <div id="plazos-devolucion">
            <h2 className="text-heading-md text-ink">5. Plazos y método de devolución</h2>
            <p className="mt-2">
              Todo reembolso aprobado se devuelve al mismo método de pago utilizado en la compra
              original (tarjeta de crédito/débito, SINPE Móvil o transferencia bancaria). Una vez
              aprobado, emitimos la devolución en un máximo de 3 días hábiles; según su banco o
              emisor de tarjeta, el crédito puede tardar entre 5 y 10 días hábiles adicionales en
              reflejarse en su estado de cuenta.
            </p>
          </div>

          <div id="disputas">
            <h2 className="text-heading-md text-ink">6. Disputas y contracargos</h2>
            <p className="mt-2">
              Si nota un cargo que no reconoce o tiene cualquier inconveniente con su facturación,
              escríbanos primero a{' '}
              <a
                href={`mailto:${contacto.correoSoporte}`}
                className="text-ink underline underline-offset-4 hover:text-accent-text"
              >
                {contacto.correoSoporte}
              </a>{' '}
              antes de abrir una disputa bancaria. Revisamos cada caso en menos de 48 horas hábiles
              para resolverlo de forma directa y transparente.
            </p>
          </div>
        </div>

        <Card className="space-y-2 text-sm text-ink-muted">
          <p className="font-medium text-ink">Soporte de facturación y reembolsos</p>
          <p>
            Correo:{' '}
            <a
              href={`mailto:${contacto.correoSoporte}`}
              className="text-ink underline underline-offset-4 hover:text-accent-text"
            >
              {contacto.correoSoporte}
            </a>
          </p>
          {contacto.telefono && <p>Teléfono: {contacto.telefono}</p>}
          <p>Horario: {contacto.horarioAtencion}</p>
          {contacto.direccionFisica && <p>Dirección: {contacto.direccionFisica}</p>}
        </Card>

        <div className="flex flex-wrap gap-3">
          <LinkButton to="/terminos" variant="secondary" size="sm">
            Ver términos del servicio
          </LinkButton>
          <LinkButton to="/privacidad" variant="secondary" size="sm">
            Ver política de privacidad
          </LinkButton>
          <LinkButton to="/contacto" variant="secondary" size="sm">
            Contacto y soporte
          </LinkButton>
        </div>
      </Container>
    </Section>
  )
}
