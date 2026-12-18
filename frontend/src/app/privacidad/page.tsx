import type { Metadata } from "next";
import Link from "next/link";
import ContenidoLegal, {
  ListaLegal,
  SeccionLegal,
} from "@/components/ContenidoLegal";
import { marca } from "@/config/marca";
import { crearMetadata } from "@/lib/seo";

export const metadata: Metadata = crearMetadata({
  titulo: "Política de privacidad",
  descripcion: `Conoce qué datos personales recoge ${marca.nombre}, con qué finalidad y cómo ejercer tus derechos.`,
  ruta: "/privacidad",
});

export default function PrivacidadPage() {
  return (
    <ContenidoLegal
      titulo="Política de privacidad"
      introduccion={`En ${marca.nombre} respetamos tu privacidad. Esta política explica qué datos recogemos, para qué los usamos y cómo puedes ejercer tus derechos.`}
    >
      <SeccionLegal titulo="1. Responsable del tratamiento">
        <p>
          Los datos personales son tratados por{" "}
          <strong className="font-bold text-principal">
            {marca.nombre}
          </strong>
          , con los siguientes datos de contacto:
        </p>
        <ListaLegal>
          <li>Razón social: {marca.legal.razonSocial}</li>
          <li>RUC: {marca.legal.ruc}</li>
          <li>Domicilio legal: {marca.legal.domicilioLegal}</li>
          <li>Dirección de atención: {marca.contacto.direccion}</li>
          <li>
            Correo electrónico:{" "}
            <a
              href={`mailto:${marca.contacto.email}`}
              className="font-semibold text-principal underline underline-offset-4 hover:text-acento"
            >
              {marca.contacto.email}
            </a>
          </li>
        </ListaLegal>
      </SeccionLegal>

      <SeccionLegal titulo="2. Datos personales que recogemos">
        <p>
          Recogemos únicamente la información necesaria para atender tu compra,
          tu cuenta y tus solicitudes:
        </p>
        <ListaLegal>
          <li>
            <strong className="font-bold text-principal">
              Datos de identificación y contacto:
            </strong>{" "}
            nombre, teléfono, dirección, correo electrónico y, cuando
            corresponde, documento de identidad (DNI o CE).
          </li>
          <li>
            <strong className="font-bold text-principal">
              Datos de compra y entrega:
            </strong>{" "}
            productos adquiridos, cantidades, importes, dirección de entrega,
            ciudad, notas de envío y método de pago elegido. No almacenamos
            números completos de tarjetas ni contraseñas de billeteras
            digitales.
          </li>
          <li>
            <strong className="font-bold text-principal">
              Datos de cuenta:
            </strong>{" "}
            nombre, correo electrónico y contraseña almacenada de forma
            protegida.
          </li>
          <li>
            <strong className="font-bold text-principal">
              Datos del Libro de Reclamaciones:
            </strong>{" "}
            nombre, documento, teléfono, correo, dirección, bien contratado,
            monto, detalle del reclamo o queja y pedido del consumidor.
          </li>
        </ListaLegal>
      </SeccionLegal>

      <SeccionLegal titulo="3. Finalidad del tratamiento">
        <p>Utilizamos tus datos para:</p>
        <ListaLegal>
          <li>Gestionar tu registro y autenticación en la tienda.</li>
          <li>
            Procesar pedidos, validar stock, coordinar pagos y realizar
            entregas.
          </li>
          <li>
            Atender consultas, cambios, devoluciones, garantías y reclamos.
          </li>
          <li>
            Registrar y responder reclamos o quejas presentados en el Libro de
            Reclamaciones.
          </li>
          <li>Cumplir obligaciones legales y contables aplicables.</li>
        </ListaLegal>
        <p>
          No utilizaremos tus datos para publicidad o comunicaciones comerciales
          no solicitadas sin tu consentimiento.
        </p>
      </SeccionLegal>

      <SeccionLegal titulo="4. Cookies y almacenamiento local">
        <p>
          Usamos una cookie técnica de sesión para mantener tu inicio de sesión
          de forma segura y almacenamiento local en tu navegador para conservar
          los productos de tu carrito. Estas tecnologías son necesarias para el
          funcionamiento de la tienda. Actualmente no utilizamos cookies
          publicitarias de terceros.
        </p>
        <p>
          Puedes eliminar las cookies o el almacenamiento local desde la
          configuración de tu navegador; ten en cuenta que algunas funciones,
          como mantener la sesión o el carrito, podrían dejar de estar
          disponibles.
        </p>
      </SeccionLegal>

      <SeccionLegal titulo="5. Compartición de datos">
        <p>
          Podemos compartir la información estrictamente necesaria con
          proveedores que nos ayudan a operar la tienda, como servicios de
          alojamiento, base de datos, almacenamiento de imágenes, empresas de
          envío o entidades financieras para procesar pagos. También podremos
          entregar datos cuando lo exija una autoridad competente conforme a
          ley. No vendemos tus datos personales.
        </p>
      </SeccionLegal>

      <SeccionLegal titulo="6. Conservación de la información">
        <p>
          Conservamos tus datos mientras mantengas tu cuenta o sean necesarios
          para las finalidades descritas, incluyendo la atención de reclamos y
          el cumplimiento de obligaciones legales. Cuando dejen de ser
          necesarios, los eliminaremos o anonimizaremos de forma segura.
        </p>
      </SeccionLegal>

      <SeccionLegal titulo="7. Tus derechos de acceso y rectificación">
        <p>
          Como titular de los datos puedes ejercer los derechos de{" "}
          <strong className="font-bold text-principal">acceso</strong>,{" "}
          <strong className="font-bold text-principal">rectificación</strong>,{" "}
          <strong className="font-bold text-principal">cancelación</strong> y{" "}
          <strong className="font-bold text-principal">oposición</strong>, así
          como solicitar información sobre el tratamiento de tus datos.
        </p>
        <p>
          Para ejercerlos, envíanos una solicitud a{" "}
          <a
            href={`mailto:${marca.contacto.email}`}
            className="font-semibold text-principal underline underline-offset-4 hover:text-acento"
          >
            {marca.contacto.email}
          </a>{" "}
          indicando tu nombre, el derecho que deseas ejercer y los datos
          necesarios para identificarte. Atenderemos tu solicitud dentro de los
          plazos establecidos por la normativa aplicable.
        </p>
      </SeccionLegal>

      <SeccionLegal titulo="8. Seguridad">
        <p>
          Aplicamos medidas técnicas y organizativas razonables para proteger
          tus datos personales contra accesos no autorizados, pérdida o
          alteración. Ningún sistema es completamente infalible, por lo que te
          recomendamos usar una contraseña segura y no compartir tu acceso.
        </p>
      </SeccionLegal>

      <SeccionLegal titulo="9. Menores de edad">
        <p>
          La tienda está dirigida a personas mayores de edad. Si eres menor de
          edad, no debes registrarte ni entregar datos personales sin la
          autorización de tu padre, madre o tutor legal.
        </p>
      </SeccionLegal>

      <SeccionLegal titulo="10. Cambios en esta política">
        <p>
          Podemos actualizar esta política cuando modifiquemos nuestros
          servicios o por cambios legales. Publicaremos la versión vigente en
          esta página con su fecha de actualización.
        </p>
      </SeccionLegal>

      <SeccionLegal titulo="11. Contacto y Libro de Reclamaciones">
        <p>
          Si tienes preguntas sobre esta política, escríbenos a{" "}
          {marca.contacto.email} o llámanos al {marca.contacto.telefono}.
          También puedes presentar un reclamo o queja en nuestro{" "}
          <Link
            href="/libro-de-reclamaciones"
            className="font-semibold text-principal underline underline-offset-4 hover:text-acento"
          >
            Libro de Reclamaciones
          </Link>
          .
        </p>
      </SeccionLegal>
    </ContenidoLegal>
  );
}

// Nota para el equipo: Estos textos son una plantilla y deben ser revisados por un asesor legal antes de publicarse.
