import { Link } from 'react-router-dom'
import { Container } from '../../components/layout/Container'
import { Section } from '../../components/layout/Section'
import { Card } from '../../components/ui/Card'
import { LinkButton } from '../../components/ui/LinkButton'
import { contacto, nombreLegal, titularidadLegal } from '../../content/contacto'
import { PageIntro } from '../shared'

export function Terminos() {
  const legal = nombreLegal()

  return (
    <Section className="py-16 sm:py-24">
      <Container className="max-w-2xl space-y-8">
        <PageIntro
          title="Términos del servicio"
          description="Las reglas claras de cómo contratamos, implementamos, facturamos y damos soporte a su negocio."
        />

        <p className="text-xs text-ink-muted">
          Última actualización: noviembre de 2026 · Proveedor: {titularidadLegal()}
          {contacto.identificacionLegal ? ` · ${contacto.identificacionLegal}` : ''}
        </p>

        <div className="space-y-6 text-sm leading-relaxed text-ink-muted">
          <div id="alcance">
            <h2 className="text-heading-md text-ink">1. Alcance del servicio</h2>
            <p className="mt-2">
              {legal} diseña, implementa y mantiene software empresarial (SaaS) y flujos
              automatizados con inteligencia artificial para negocios de servicios: agenda y
              reservas, atención por WhatsApp y web, seguimiento de cobros y facturación
              electrónica.
            </p>
            <p className="mt-2">
              La suscripción cubre el uso continuo de la plataforma, alojamiento, actualizaciones y
              soporte en español. La implementación inicial se cobra una sola vez según el alcance
              especificado por escrito en su propuesta comercial.
            </p>
          </div>

          <div id="entrega">
            <h2 className="text-heading-md text-ink">2. Plazos de implementación y entrega</h2>
            <p className="mt-2">
              El servicio se entrega de forma 100% digital. Una vez aprobada la propuesta y
              recibida la información operativa de su negocio (servicios, precios, horarios y
              accesos requeridos), la implementación habitual toma entre 5 y 15 días hábiles. Los
              proyectos a la medida definen su cronograma e hitos de entrega dentro de la propuesta
              firmada.
            </p>
          </div>

          <div id="precios-y-pagos">
            <h2 className="text-heading-md text-ink">3. Precios, monedas y facturación recurrente</h2>
            <p className="mt-2">
              Los precios se expresan en colones costarricenses (CRC) o dólares estadounidenses
              (USD) y no incluyen IVA (13% en Costa Rica cuando corresponda). La suscripción se
              cobra por adelantado de forma mensual o anual; en modalidad anual se facturan 10
              meses por adelantado (equivalente a 2 meses gratis).
            </p>
            <p className="mt-2">
              El cobro recurrente solo inicia después de que usted aprueba su propuesta y autoriza
              su método de pago. Aceptamos tarjetas de crédito y débito (Visa, Mastercard y
              American Express) procesadas mediante pasarelas cifradas con estándar PCI-DSS, además
              de SINPE Móvil y transferencia bancaria en Costa Rica. {legal} no almacena números
              completos de tarjeta en sus servidores.
            </p>
            <p className="mt-2">
              Si un cobro recurrente falla, le notificamos por correo y el sistema permanece activo
              durante un periodo de gracia de 10 días calendario antes de suspenderse. Cualquier
              ajuste futuro en las tarifas se notifica con al menos 30 días de anticipación.
            </p>
          </div>

          <div id="cancelacion-y-reembolsos">
            <h2 className="text-heading-md text-ink">4. Cancelación, reembolsos y disputas</h2>
            <p className="mt-2">
              Puede cancelar su suscripción en cualquier momento antes del siguiente ciclo de cobro
              sin penalidades escribiendo a{' '}
              <a
                href={`mailto:${contacto.correoSoporte}`}
                className="text-ink underline underline-offset-4 hover:text-accent-text"
              >
                {contacto.correoSoporte}
              </a>
              . Las condiciones detalladas de reembolsos para suscripciones mensuales, anuales,
              implementación inicial y resolución de disputas se rigen por nuestra{' '}
              <Link
                to="/reembolsos"
                className="text-ink underline underline-offset-4 hover:text-accent-text"
              >
                política de reembolsos y cancelaciones
              </Link>
              .
            </p>
          </div>

          <div id="uso-aceptable">
            <h2 className="text-heading-md text-ink">5. Uso aceptable y límites de la plataforma</h2>
            <p className="mt-2">
              El cliente se compromete a utilizar el sistema únicamente para actividades comerciales
              lícitas y a cumplir las políticas aplicables de mensajería y protección de datos. No
              se permite usar la plataforma para actividades fraudulentas, ilegales o restringidas.
            </p>
            <p className="mt-2">
              El asistente con IA opera estrictamente con la información provista por el negocio
              para atender consultas, agendar citas y registrar pedidos. No sustituye criterio
              profesional ni emite diagnósticos médicos, veterinarios, asesoría legal ni asesoría
              financiera.
            </p>
            <p className="mt-2">
              {legal} provee software de gestión y seguimiento administrativo. No actúa como banco,
              entidad financiera ni intermediario de fondos entre su negocio y sus clientes finales.
            </p>
          </div>

          <div id="datos">
            <h2 className="text-heading-md text-ink">6. Propiedad de los datos</h2>
            <p className="mt-2">
              Los datos de su negocio y de sus clientes son suyos. Puede solicitar una exportación
              en cualquier momento; al cancelar el servicio se los entregamos exportados y la copia
              se elimina de forma segura después de 30 días calendario. Consulte el detalle completo
              en nuestra{' '}
              <Link
                to="/privacidad"
                className="text-ink underline underline-offset-4 hover:text-accent-text"
              >
                política de privacidad
              </Link>
              .
            </p>
          </div>

          <div id="garantia">
            <h2 className="text-heading-md text-ink">7. Garantía de alcance y soporte</h2>
            <p className="mt-2">
              Las metas concretas de cada implementación quedan documentadas por escrito en la
              propuesta. Si el sistema entregado no cumple lo acordado, lo corregimos sin costo
              adicional hasta cumplirlo o aplicamos el ajuste correspondiente según nuestra política
              de reembolsos. El soporte oficial se brinda en horario de {contacto.horarioAtencion}.
            </p>
          </div>
        </div>

        <Card className="space-y-1.5 text-sm text-ink-muted">
          <p className="font-medium text-ink">Datos del proveedor</p>
          <p>{titularidadLegal()}</p>
          <p>{contacto.direccionFisica || contacto.ubicacionGeneral}</p>
          <p>
            Soporte y facturación:{' '}
            <a
              href={`mailto:${contacto.correoSoporte}`}
              className="text-ink underline underline-offset-4 hover:text-accent-text"
            >
              {contacto.correoSoporte}
            </a>
            {' · '}
            Ventas:{' '}
            <a
              href={`mailto:${contacto.correo}`}
              className="text-ink underline underline-offset-4 hover:text-accent-text"
            >
              {contacto.correo}
            </a>
          </p>
        </Card>

        <div className="flex flex-wrap gap-3">
          <LinkButton to="/reembolsos" variant="secondary" size="sm">
            Ver política de reembolsos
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
