import type { Metadata } from "next";
import Link from "next/link";
import ContenidoLegal, {
  ListaLegal,
  SeccionLegal,
} from "@/components/ContenidoLegal";
import { marca } from "@/config/marca";
import { crearMetadata } from "@/lib/seo";

export const metadata: Metadata = crearMetadata({
  titulo: "Cambios y devoluciones",
  descripcion: `Conoce cómo solicitar cambios o devoluciones en ${marca.nombre} y cuáles son los requisitos.`,
  ruta: "/cambios-y-devoluciones",
});

export default function CambiosYDevolucionesPage() {
  return (
    <ContenidoLegal
      titulo="Cambios y devoluciones"
      introduccion={`Queremos que compres con tranquilidad. Aquí encontrarás cómo solicitar un cambio o devolución en ${marca.nombre}, sin perjuicio de los derechos que te reconoce la ley.`}
    >
      <SeccionLegal titulo="1. Alcance y derechos del consumidor">
        <p>
          Esta política se aplica a productos comprados en nuestra tienda
          online. Se interpreta de forma complementaria a la Ley N.° 29571,
          Código de Protección y Defensa del Consumidor, y no limita los
          derechos legales que te correspondan.
        </p>
      </SeccionLegal>

      <SeccionLegal titulo="2. Plazo para solicitar un cambio">
        <p>
          Para cambios de talla, modelo o color, escríbenos dentro de los{" "}
          <strong className="font-bold text-principal">
            7 días calendario
          </strong>{" "}
          siguientes a la recepción del pedido. El cambio está sujeto a
          disponibilidad de stock. Para productos defectuosos o entregados de
          forma incorrecta, comunícate con nosotros lo antes posible; no existe
          un plazo que reduzca tu garantía legal.
        </p>
      </SeccionLegal>

      <SeccionLegal titulo="3. Condiciones del producto">
        <p>Para aceptar un cambio por talla o modelo, el producto debe:</p>
        <ListaLegal>
          <li>Estar sin uso, lavado ni alteraciones.</li>
          <li>Conservar etiquetas, empaques y accesorios originales.</li>
          <li>
            Presentarse con el número de pedido o comprobante de compra.
          </li>
          <li>
            No tratarse de un producto personalizado o hecho a medida, salvo
            que presente un defecto de fabricación.
          </li>
        </ListaLegal>
      </SeccionLegal>

      <SeccionLegal titulo="4. Procedimiento para solicitar un cambio">
        <p>
          Escríbenos a {marca.contacto.email} o por WhatsApp indicando tu
          número de pedido, el producto que deseas cambiar y el motivo. Si
          corresponde a un defecto, adjunta fotografías. Revisaremos tu
          solicitud y te indicaremos la forma de envío o entrega del producto.
        </p>
        <p>
          Los productos enviados sin coordinación previa pueden no ser
          recibidos. Una vez recibido y revisado el artículo, coordinaremos el
          cambio por otro disponible o, de corresponder, la devolución del
          importe.
        </p>
      </SeccionLegal>

      <SeccionLegal titulo="5. Productos defectuosos o artículos incorrectos">
        <p>
          Si recibes un producto con un defecto de fabricación o un artículo
          distinto al solicitado, contáctanos lo antes posible y conserva el
          empaque. Coordinaremos la reposición, el cambio o la devolución según
          corresponda. Los costos de envío derivados de un error nuestro o de
          un defecto serán asumidos por la tienda.
        </p>
      </SeccionLegal>

      <SeccionLegal titulo="6. Reembolsos">
        <p>
          Cuando corresponda un reembolso, lo realizaremos por el mismo medio
          de pago utilizado en la compra, una vez validado el producto o la
          solicitud. El tiempo de abono depende de los plazos operativos del
          medio de pago o entidad financiera correspondiente. Te informaremos
          el estado de tu reembolso por los canales de contacto registrados.
        </p>
      </SeccionLegal>

      <SeccionLegal titulo="7. Costos de envío en cambios">
        <p>
          En cambios por talla o modelo solicitados por preferencia del
          cliente, el costo de envío de ida y retorno es asumido por el
          cliente. En cambios o devoluciones originados por error de la tienda
          o defecto del producto, asumimos los costos de envío coordinados.
        </p>
      </SeccionLegal>

      <SeccionLegal titulo="8. Excepciones">
        <p>
          No se aceptan cambios de productos personalizados, usados, lavados o
          dañados por un uso indebido, salvo defecto de fabricación. Tampoco se
          aceptan productos sin sus etiquetas o empaques cuando ello impida
          verificar su estado. Estas excepciones no afectan tu derecho a
          reclamar por productos defectuosos.
        </p>
      </SeccionLegal>

      <SeccionLegal titulo="9. Atención y Libro de Reclamaciones">
        <p>
          Para consultas sobre cambios o devoluciones contáctanos en{" "}
          {marca.contacto.email} o al {marca.contacto.telefono}. También puedes
          registrar tu reclamo o queja en el{" "}
          <Link
            href="/libro-de-reclamaciones"
            className="font-semibold text-principal underline underline-offset-4 hover:text-acento"
          >
            Libro de Reclamaciones
          </Link>{" "}
          y revisar nuestros{" "}
          <Link
            href="/terminos"
            className="font-semibold text-principal underline underline-offset-4 hover:text-acento"
          >
            términos y condiciones
          </Link>
          .
        </p>
      </SeccionLegal>
    </ContenidoLegal>
  );
}

// Nota para el equipo: Estos textos son una plantilla y deben ser revisados por un asesor legal antes de publicarse.
