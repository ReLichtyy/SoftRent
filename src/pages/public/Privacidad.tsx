import { Container } from '../../components/layout/Container'
import { Section } from '../../components/layout/Section'
import { Card } from '../../components/ui/Card'
import { LinkButton } from '../../components/ui/LinkButton'
import { contacto, nombreLegal, titularidadLegal } from '../../content/contacto'
import { PageIntro } from '../shared'

export function Privacidad() {
  const legal = nombreLegal()

  return (
    <Section className="py-16 sm:py-24">
      <Container className="max-w-2xl space-y-8">
        <PageIntro
          title="Política de privacidad"
          description="Cómo recolectamos, protegemos y tratamos los datos de su negocio y de sus clientes bajo la Ley 8968. En lenguaje claro, sin letra chica."
        />

        <p className="text-xs text-ink-muted">
          Última actualización: noviembre de 2026 · Responsable: {titularidadLegal()}
        </p>

        <div className="space-y-6 text-sm leading-relaxed text-ink-muted">
          <div id="datos-recolectados">
            <h2 className="text-heading-md text-ink">1. Qué datos recolectamos y para qué</h2>
            <p className="mt-2">
              Tratamos únicamente los datos necesarios para cotizar, implementar, facturar y operar
              su sistema: nombre de contacto, nombre del negocio, correo electrónico, teléfono o
              WhatsApp, catálogo de servicios, precios, horarios, citas o pedidos y las
              conversaciones que el asistente atiende en nombre de su negocio.
            </p>
          </div>

          <div id="ley-8968">
            <h2 className="text-heading-md text-ink">
              2. Cumplimiento de la Ley 8968 de protección de datos personales
            </h2>
            <p className="mt-2">
              Tratamos los datos personales conforme a la Ley 8968 de Costa Rica y su reglamento:
              recolectamos únicamente la información necesaria para una finalidad concreta y
              explícita, registramos el consentimiento correspondiente y permitimos a cualquier
              titular solicitar acceso, rectificación o baja de sus datos en cualquier momento.
            </p>
          </div>

          <div id="pagos-y-proveedores">
            <h2 className="text-heading-md text-ink">3. Datos de pago y proveedores técnicos</h2>
            <p className="mt-2">
              No vendemos ni alquilamos sus datos personales. Para brindar el servicio de forma
              segura, trabajamos con proveedores técnicos estrictamente necesarios (infraestructura
              en la nube, correo electrónico, mensajería, facturación y procesamiento de pagos),
              quienes tratan la información bajo acuerdos de confidencialidad y medidas de seguridad
              equivalentes.
            </p>
            <p className="mt-2">
              Los pagos con tarjeta de crédito y débito se procesan a través de pasarelas de pago
              certificadas bajo el estándar PCI-DSS con cifrado HTTPS/TLS. {legal} nunca almacena
              números completos de tarjeta ni códigos de seguridad (CVV).
            </p>
          </div>

          <div id="seguridad-y-acceso">
            <h2 className="text-heading-md text-ink">4. Seguridad, acceso y retención</h2>
            <p className="mt-2">
              El acceso a la información operativa de su negocio se controla mediante roles (dueño,
              agente o solo lectura), respaldos diarios y transmisión cifrada (HTTPS). Al cancelar
              su suscripción, entregamos la exportación de sus datos y eliminamos nuestras copias
              operativas después de 30 días calendario, salvo la información contable o fiscal que la
              ley exija conservar.
            </p>
          </div>

          <div id="derechos">
            <h2 className="text-heading-md text-ink">5. Sus derechos y contacto de privacidad</h2>
            <p className="mt-2">
              Puede solicitar acceso, corrección, portabilidad o eliminación de sus datos
              escribiendo a{' '}
              <a
                href={`mailto:${contacto.correoSoporte}`}
                className="text-ink underline underline-offset-4 hover:text-accent-text"
              >
                {contacto.correoSoporte}
              </a>{' '}
              o{' '}
              <a
                href={`mailto:${contacto.correo}`}
                className="text-ink underline underline-offset-4 hover:text-accent-text"
              >
                {contacto.correo}
              </a>
              . Respondemos toda solicitud en un plazo máximo de 5 días hábiles.
            </p>
          </div>
        </div>

        <Card className="space-y-1.5 text-sm text-ink-muted">
          <p className="font-medium text-ink">Responsable del tratamiento</p>
          <p>{titularidadLegal()}</p>
          <p>{contacto.direccionFisica || contacto.ubicacionGeneral}</p>
          <p>
            Correo:{' '}
            <a
              href={`mailto:${contacto.correoSoporte}`}
              className="text-ink underline underline-offset-4 hover:text-accent-text"
            >
              {contacto.correoSoporte}
            </a>
          </p>
        </Card>

        <div className="flex flex-wrap gap-3">
          <LinkButton to="/terminos" variant="secondary" size="sm">
            Ver términos del servicio
          </LinkButton>
          <LinkButton to="/reembolsos" variant="secondary" size="sm">
            Ver política de reembolsos
          </LinkButton>
          <LinkButton to="/contacto" variant="secondary" size="sm">
            Contacto y soporte
          </LinkButton>
        </div>
      </Container>
    </Section>
  )
}
