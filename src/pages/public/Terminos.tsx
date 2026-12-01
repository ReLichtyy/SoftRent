import { Link } from '../../i18n/Link'
import { Container } from '../../components/layout/Container'
import { Section } from '../../components/layout/Section'
import { Card } from '../../components/ui/Card'
import { LinkButton } from '../../components/ui/LinkButton'
import { contacto, nombreLegal, titularidadLegal } from '../../content/contacto'
import { contacto as contactoEn, titularidadLegal as titularidadLegalEn } from '../../content/en/contacto'
import { useLocale } from '../../i18n/useLocale'
import { Link as RouterLink } from 'react-router-dom'
import { PageIntro } from '../shared'

function TerminosEs() {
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
                to="/refunds"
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
                to="/privacy"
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
          <LinkButton to="/refunds" variant="secondary" size="sm">
            Ver política de reembolsos
          </LinkButton>
          <LinkButton to="/privacy" variant="secondary" size="sm">
            Ver política de privacidad
          </LinkButton>
          <LinkButton to="/contact" variant="secondary" size="sm">
            Contacto y soporte
          </LinkButton>
        </div>
      </Container>
    </Section>
  )
}

function TerminosEn() {
  const legal = nombreLegal()
  const contacto = contactoEn

  return (
    <Section className="py-16 sm:py-24">
      <Container className="max-w-2xl space-y-8">
        <PageIntro
          title="Terms of service"
          description="The clear rules for how we contract, implement, bill and support your business."
        />

        <p className="text-xs text-ink-muted">
          Last updated: November 2026 · Provider: {titularidadLegalEn()}
          {contacto.identificacionLegal ? ` · ${contacto.identificacionLegal}` : ''}
        </p>

        <p className="text-xs text-ink-muted">
          This English version is provided for convenience. If there is any discrepancy, the{' '}
          <RouterLink to="/terms" hrefLang="es" className="text-ink underline underline-offset-4 hover:text-accent-text">
            Spanish version
          </RouterLink>{' '}
          prevails.
        </p>

        <div className="space-y-6 text-sm leading-relaxed text-ink-muted">
          <div id="alcance">
            <h2 className="text-heading-md text-ink">1. Scope of the service</h2>
            <p className="mt-2">
              {legal} designs, implements and maintains business software (SaaS) and automated
              workflows with artificial intelligence for service businesses: scheduling and
              bookings, WhatsApp and web customer service, payment follow-up and electronic
              invoicing.
            </p>
            <p className="mt-2">
              The subscription covers ongoing use of the platform, hosting, updates and support in
              Spanish. Initial implementation is charged once, according to the scope specified in
              writing in your commercial proposal.
            </p>
          </div>

          <div id="entrega">
            <h2 className="text-heading-md text-ink">2. Implementation and delivery timelines</h2>
            <p className="mt-2">
              The service is delivered 100% digitally. Once the proposal is approved and we receive
              your business’s operating information (services, prices, hours and required
              access), implementation usually takes 5 to 15 business days. Custom projects define
              their schedule and delivery milestones in the signed proposal.
            </p>
          </div>

          <div id="precios-y-pagos">
            <h2 className="text-heading-md text-ink">3. Prices, currencies and recurring billing</h2>
            <p className="mt-2">
              Prices are expressed in Costa Rican colones (CRC) or US dollars (USD) and do not
              include VAT (13% in Costa Rica where applicable). The subscription is billed in
              advance, monthly or annually; on annual billing, 10 months are billed in advance
              (equivalent to 2 months free).
            </p>
            <p className="mt-2">
              Recurring billing only starts after you approve your proposal and authorize your
              payment method. We accept credit and debit cards (Visa, Mastercard and American
              Express) processed through encrypted, PCI-DSS compliant payment gateways, plus SINPE
              Móvil and bank transfer in Costa Rica. {legal} does not store full card numbers on its
              servers.
            </p>
            <p className="mt-2">
              If a recurring charge fails, we notify you by email and the system stays active for a
              grace period of 10 calendar days before it is suspended. Any future change to our
              rates is announced at least 30 days in advance.
            </p>
          </div>

          <div id="cancelacion-y-reembolsos">
            <h2 className="text-heading-md text-ink">4. Cancellation, refunds and disputes</h2>
            <p className="mt-2">
              You can cancel your subscription at any time before the next billing cycle with no
              penalty by writing to{' '}
              <a href={`mailto:${contacto.correoSoporte}`} className="text-ink underline underline-offset-4 hover:text-accent-text">
                {contacto.correoSoporte}
              </a>
              . Detailed refund terms for monthly and annual subscriptions, initial implementation
              and dispute resolution are governed by our{' '}
              <Link to="/refunds" className="text-ink underline underline-offset-4 hover:text-accent-text">
                refund and cancellation policy
              </Link>
              .
            </p>
          </div>

          <div id="uso-aceptable">
            <h2 className="text-heading-md text-ink">5. Acceptable use and platform limits</h2>
            <p className="mt-2">
              The customer agrees to use the system only for lawful business activities and to
              comply with applicable messaging and data protection policies. The platform may not be
              used for fraudulent, illegal or restricted activities.
            </p>
            <p className="mt-2">
              The AI assistant operates strictly with the information provided by the business to
              answer inquiries, book appointments and record orders. It does not replace
              professional judgment and does not provide medical or veterinary diagnoses, legal
              advice or financial advice.
            </p>
            <p className="mt-2">
              {legal} provides management and administrative tracking software. It does not act as a
              bank, financial institution or intermediary of funds between your business and your
              end customers.
            </p>
          </div>

          <div id="datos">
            <h2 className="text-heading-md text-ink">6. Data ownership</h2>
            <p className="mt-2">
              Your business’s and your customers’ data belong to you. You can request an export at
              any time; when you cancel the service we deliver it exported and the copy is securely
              deleted after 30 calendar days. See the full details in our{' '}
              <Link to="/privacy" className="text-ink underline underline-offset-4 hover:text-accent-text">
                privacy policy
              </Link>
              .
            </p>
          </div>

          <div id="garantia">
            <h2 className="text-heading-md text-ink">7. Scope guarantee and support</h2>
            <p className="mt-2">
              The specific goals of each implementation are documented in writing in the proposal.
              If the delivered system does not meet what was agreed, we fix it at no additional cost
              until it does, or apply the corresponding adjustment under our refund policy. Official
              support is provided {contacto.horarioAtencion}.
            </p>
          </div>
        </div>

        <Card className="space-y-1.5 text-sm text-ink-muted">
          <p className="font-medium text-ink">Provider details</p>
          <p>{titularidadLegalEn()}</p>
          <p>{contacto.direccionFisica || contacto.ubicacionGeneral}</p>
          <p>
            Support and billing:{' '}
            <a href={`mailto:${contacto.correoSoporte}`} className="text-ink underline underline-offset-4 hover:text-accent-text">
              {contacto.correoSoporte}
            </a>
            {' · '}
            Sales:{' '}
            <a href={`mailto:${contacto.correo}`} className="text-ink underline underline-offset-4 hover:text-accent-text">
              {contacto.correo}
            </a>
          </p>
        </Card>

        <div className="flex flex-wrap gap-3">
          <LinkButton to="/refunds" variant="secondary" size="sm">
            See refund policy
          </LinkButton>
          <LinkButton to="/privacy" variant="secondary" size="sm">
            See privacy policy
          </LinkButton>
          <LinkButton to="/contact" variant="secondary" size="sm">
            Contact and support
          </LinkButton>
        </div>
      </Container>
    </Section>
  )
}

export function Terminos() {
  return useLocale() === 'en' ? <TerminosEn /> : <TerminosEs />
}
