import type { Metadata } from "next";
import Link from "next/link";
import ContenidoLegal, {
  ListaLegal,
  SeccionLegal,
} from "@/components/ContenidoLegal";
import { marca } from "@/config/marca";
import { crearMetadata } from "@/lib/seo";

export const metadata: Metadata = crearMetadata({
  titulo: "Términos y condiciones",
  descripcion: `Conoce las condiciones de compra, pagos, envíos y atención de ${marca.nombre}.`,
  ruta: "/terminos",
});

export default function TerminosPage() {
  return (
    <ContenidoLegal
      titulo="Términos y condiciones"
      introduccion={`Estos términos regulan el uso del sitio web y las compras realizadas en ${marca.nombre}. Al navegar o comprar aceptas las condiciones descritas aquí y nuestra política de privacidad.`}
    >
      <SeccionLegal titulo="1. Datos del titular del sitio">
        <p>
          El sitio es operado por{" "}
          <strong className="font-bold text-principal">
            {marca.nombre}
          </strong>
          . Datos del titular:
        </p>
        <ListaLegal>
          <li>Razón social: {marca.legal.razonSocial}</li>
          <li>RUC: {marca.legal.ruc}</li>
          <li>Domicilio legal: {marca.legal.domicilioLegal}</li>
          <li>
            Correo de contacto:{" "}
            <a
              href={`mailto:${marca.contacto.email}`}
              className="font-semibold text-principal underline underline-offset-4 hover:text-acento"
            >
              {marca.contacto.email}
            </a>
          </li>
          <li>Teléfono: {marca.contacto.telefono}</li>
          <li>Dirección de atención: {marca.contacto.direccion}</li>
        </ListaLegal>
      </SeccionLegal>

      <SeccionLegal titulo="2. Objeto y aceptación">
        <p>
          {marca.nombre} comercializa gorras y accesorios de moda a través de
          este sitio web. La información publicada tiene fines informativos y
          comerciales. Al realizar un pedido declaras haber leído y aceptado
          estos términos, la{" "}
          <Link
            href="/privacidad"
            className="font-semibold text-principal underline underline-offset-4 hover:text-acento"
          >
            política de privacidad
          </Link>{" "}
          y la política de{" "}
          <Link
            href="/cambios-y-devoluciones"
            className="font-semibold text-principal underline underline-offset-4 hover:text-acento"
          >
            cambios y devoluciones
          </Link>
          .
        </p>
      </SeccionLegal>

      <SeccionLegal titulo="3. Productos y disponibilidad">
        <p>
          Las fotografías e ilustraciones son referenciales y pueden variar
          ligeramente en tono o presentación según la pantalla del dispositivo.
          Los productos están sujetos a disponibilidad de stock. El sitio
          valida existencias y precios al confirmar cada pedido y puede
          informarte si algún artículo no se encuentra disponible.
        </p>
      </SeccionLegal>

      <SeccionLegal titulo="4. Precios y métodos de pago">
        <p>
          Los precios se expresan en soles peruanos ({marca.moneda}) e incluyen
          los impuestos aplicables cuando correspondan. Los precios pueden
          cambiar sin aviso previo; se aplica el precio vigente al momento de
          confirmar el pedido.
        </p>
        <p>
          Aceptamos los métodos de pago indicados en el proceso de compra:
          Yape, Plin, transferencia bancaria y pago contra entrega, según
          disponibilidad. La confirmación del pedido está sujeta a la
          validación del pago cuando el método elegido lo requiera.
        </p>
      </SeccionLegal>

      <SeccionLegal titulo="5. Proceso de compra y entrega">
        <p>
          Al finalizar la compra recibirás un número de pedido y las
          instrucciones correspondientes. La entrega se coordina por los medios
          de contacto registrados. Realizamos envíos a todo el país; los plazos
          y costos de envío son referenciales y se confirman según la ciudad y
          la modalidad acordada.
        </p>
        <p>
          Es responsabilidad del cliente proporcionar datos de contacto y
          dirección correctos. Si necesitas modificar la entrega, comunícate lo
          antes posible por nuestros canales de atención.
        </p>
      </SeccionLegal>

      <SeccionLegal titulo="6. Cambios, devoluciones y garantías">
        <p>
          Las condiciones para cambios, devoluciones y atención de productos
          defectuosos se detallan en la política de{" "}
          <Link
            href="/cambios-y-devoluciones"
            className="font-semibold text-principal underline underline-offset-4 hover:text-acento"
          >
            cambios y devoluciones
          </Link>
          . Estas condiciones se aplican sin perjuicio de los derechos que te
          reconoce la Ley N.° 29571, Código de Protección y Defensa del
          Consumidor.
        </p>
      </SeccionLegal>

      <SeccionLegal titulo="7. Libro de reclamaciones">
        <p>
          Contamos con un{" "}
          <Link
            href="/libro-de-reclamaciones"
            className="font-semibold text-principal underline underline-offset-4 hover:text-acento"
          >
            Libro de Reclamaciones
          </Link>{" "}
          virtual para registrar reclamos o quejas sobre nuestros productos o
          la atención brindada. Al enviarlo recibirás un número de hoja de
          reclamación y atenderemos tu solicitud conforme a la normativa de
          protección al consumidor.
        </p>
      </SeccionLegal>

      <SeccionLegal titulo="8. Propiedad intelectual">
        <p>
          El nombre comercial, logotipo, fotografías, textos y demás contenidos
          de este sitio pertenecen a {marca.nombre} o se utilizan con
          autorización. No está permitida su reproducción, distribución o uso
          comercial sin consentimiento previo.
        </p>
      </SeccionLegal>

      <SeccionLegal titulo="9. Uso del sitio y responsabilidad">
        <p>
          Debemos procurar que el sitio esté disponible y actualizado, pero no
          garantizamos que opere sin interrupciones o errores ajenos a nuestro
          control. No nos hacemos responsables por daños derivados de un uso
          indebido del sitio o del incumplimiento de estos términos. Nada en
          esta sección limita los derechos irrenunciables del consumidor.
        </p>
      </SeccionLegal>

      <SeccionLegal titulo="10. Datos personales">
        <p>
          El tratamiento de tus datos personales se explica en nuestra{" "}
          <Link
            href="/privacidad"
            className="font-semibold text-principal underline underline-offset-4 hover:text-acento"
          >
            política de privacidad
          </Link>
          . Puedes ejercer tus derechos de acceso, rectificación, cancelación y
          oposición escribiendo a {marca.contacto.email}.
        </p>
      </SeccionLegal>

      <SeccionLegal titulo="11. Modificaciones y ley aplicable">
        <p>
          Podemos actualizar estos términos para reflejar cambios en nuestros
          servicios o en la normativa aplicable. La versión publicada en este
          sitio rige desde su fecha de actualización. Estos términos se rigen
          por las leyes de la República del Perú y por las normas de protección
          al consumidor vigentes.
        </p>
      </SeccionLegal>
    </ContenidoLegal>
  );
}

// Nota para el equipo: Estos textos son una plantilla y deben ser revisados por un asesor legal antes de publicarse.
