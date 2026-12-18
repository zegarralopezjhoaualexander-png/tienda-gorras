import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import DetallePedidoItems from "@/components/DetallePedidoItems";
import EstadoPedidoBadge from "@/components/EstadoPedidoBadge";
import { marca } from "@/config/marca";
import {
  ETIQUETAS_PAGO,
  formatearFecha,
  formatearPrecio,
  type Pedido,
} from "@/lib/api";
import { crearMetadata } from "@/lib/seo";
import { fetchBackend, obtenerTokenSesion } from "@/lib/servidor";

export const dynamic = "force-dynamic";

export const metadata: Metadata = crearMetadata({
  titulo: "Pedido confirmado",
  descripcion: "Confirmación e instrucciones de pago de tu pedido.",
  ruta: "/pedido",
  indexar: false,
});

type Props = {
  params: Promise<{ id: string }>;
};

function InstruccionesPago({ pedido }: { pedido: Pedido }) {
  const referencia = `Pedido #${pedido.id} - ${formatearPrecio(pedido.total)}`;

  if (pedido.metodoPago === "yape") {
    return (
      <div className="space-y-2 text-sm leading-6 text-texto/75">
        <p>
          Realiza el Yape al número{" "}
          <strong className="text-principal">
            {marca.pagos.yape.numero}
          </strong>{" "}
          a nombre de{" "}
          <strong className="text-principal">{marca.pagos.yape.titular}</strong>.
        </p>
        <p>
          Coloca como referencia:{" "}
          <strong className="text-principal">{referencia}</strong>. Luego envía
          la captura por WhatsApp.
        </p>
      </div>
    );
  }

  if (pedido.metodoPago === "plin") {
    return (
      <div className="space-y-2 text-sm leading-6 text-texto/75">
        <p>
          Realiza el Plin al número{" "}
          <strong className="text-principal">
            {marca.pagos.plin.numero}
          </strong>{" "}
          a nombre de{" "}
          <strong className="text-principal">{marca.pagos.plin.titular}</strong>.
        </p>
        <p>
          Coloca como referencia:{" "}
          <strong className="text-principal">{referencia}</strong>. Luego envía
          la captura por WhatsApp.
        </p>
      </div>
    );
  }

  if (pedido.metodoPago === "transferencia") {
    const transferencia = marca.pagos.transferencia;
    return (
      <dl className="space-y-2 text-sm leading-6 text-texto/75">
        <div>
          <dt className="inline font-semibold text-principal">Banco: </dt>
          <dd className="inline">{transferencia.banco}</dd>
        </div>
        <div>
          <dt className="inline font-semibold text-principal">Cuenta: </dt>
          <dd className="inline">{transferencia.cuenta}</dd>
        </div>
        <div>
          <dt className="inline font-semibold text-principal">CCI: </dt>
          <dd className="inline">{transferencia.cci}</dd>
        </div>
        <div>
          <dt className="inline font-semibold text-principal">Titular: </dt>
          <dd className="inline">{transferencia.titular}</dd>
        </div>
        <p>
          Envía el comprobante por WhatsApp indicando el pedido{" "}
          <strong className="text-principal">#{pedido.id}</strong>.
        </p>
      </dl>
    );
  }

  return (
    <p className="text-sm leading-6 text-texto/75">
      Pagarás en efectivo al momento de recibir tu pedido. Ten listo el monto
      exacto de {formatearPrecio(pedido.total)}.
    </p>
  );
}

export default async function GraciasPage({ params }: Props) {
  const { id } = await params;
  const token = await obtenerTokenSesion();

  if (!token) {
    redirect(`/login?next=${encodeURIComponent(`/pedido/${id}/gracias`)}`);
  }

  const response = await fetchBackend(
    `/api/pedidos/${encodeURIComponent(id)}`,
    {},
    token
  );

  if (response.status === 404 || response.status === 400) {
    notFound();
  }

  if (!response.ok) {
    throw new Error("No se pudo cargar el pedido");
  }

  const data = (await response.json()) as { pedido: Pedido };
  const pedido = data.pedido;
  const mensajeWhatsApp = `Hola, quiero confirmar mi pedido #${pedido.id} por un total de ${formatearPrecio(pedido.total)}.`;
  const urlWhatsApp = `https://wa.me/${marca.whatsapp}?text=${encodeURIComponent(mensajeWhatsApp)}`;

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-green-200 bg-green-50 p-6 text-center">
        <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-green-600 text-2xl font-black text-white">
          ✓
        </span>
        <h1 className="mt-4 text-3xl font-black tracking-tight text-principal">
          ¡Gracias por tu compra!
        </h1>
        <p className="mt-2 text-sm leading-6 text-texto/70">
          Tu pedido <strong className="text-principal">#{pedido.id}</strong> fue
          registrado correctamente. Te contactaremos para coordinar la entrega.
        </p>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <section className="rounded-3xl border border-borde bg-superficie p-5 shadow-sm sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-black text-principal">
              Resumen del pedido
            </h2>
            <EstadoPedidoBadge estado={pedido.estado} />
          </div>
          <p className="mt-1 text-xs text-texto/55">
            {formatearFecha(pedido.fecha)}
          </p>

          <div className="mt-4 border-t border-borde pt-4">
            <DetallePedidoItems detalles={pedido.detalles} />
          </div>

          <dl className="mt-4 space-y-2 border-t border-borde pt-4 text-sm">
            <div className="flex justify-between text-texto/70">
              <dt>Subtotal</dt>
              <dd className="font-semibold text-principal">
                {formatearPrecio(pedido.subtotal)}
              </dd>
            </div>
            <div className="flex justify-between text-texto/70">
              <dt>Descuento</dt>
              <dd className="font-semibold text-principal">
                - {formatearPrecio(pedido.descuento)}
              </dd>
            </div>
            <div className="flex justify-between border-t border-borde pt-2 text-base font-black text-principal">
              <dt>Total</dt>
              <dd>{formatearPrecio(pedido.total)}</dd>
            </div>
          </dl>
        </section>

        <div className="space-y-6">
          <section className="rounded-3xl border border-borde bg-superficie p-5 shadow-sm sm:p-6">
            <h2 className="text-lg font-black text-principal">
              Instrucciones de pago
            </h2>
            <p className="mt-1 text-sm font-bold text-acento">
              {ETIQUETAS_PAGO[pedido.metodoPago]}
            </p>
            <div className="mt-3">
              <InstruccionesPago pedido={pedido} />
            </div>
            <p className="mt-4 rounded-2xl border border-acento/25 bg-acento/10 px-4 py-3 text-xs leading-5 text-texto/70">
              Los datos de pago son de ejemplo y deben ser reemplazados por el
              cliente en la configuración de la marca.
            </p>
          </section>

          <section className="rounded-3xl border border-borde bg-superficie p-5 shadow-sm sm:p-6">
            <h2 className="text-lg font-black text-principal">
              Datos de envío
            </h2>
            <ul className="mt-3 space-y-1 text-sm leading-6 text-texto/70">
              <li>
                <strong className="text-principal">{pedido.nombreContacto}</strong>
              </li>
              <li>{pedido.telefono}</li>
              <li>{pedido.direccion}</li>
              <li>{pedido.ciudad}</li>
              {pedido.notas && <li>Notas: {pedido.notas}</li>}
            </ul>
          </section>
        </div>
      </div>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <a
          href={urlWhatsApp}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center rounded-full bg-green-600 px-6 py-3.5 text-sm font-bold text-white transition-colors hover:bg-green-700"
        >
          Enviar comprobante por WhatsApp
        </a>
        <Link
          href="/mis-pedidos"
          className="inline-flex items-center justify-center rounded-full border border-borde bg-superficie px-6 py-3.5 text-sm font-bold text-principal transition-colors hover:border-acento hover:text-acento"
        >
          Ver mis pedidos
        </Link>
        <Link
          href="/productos"
          className="inline-flex items-center justify-center rounded-full border border-borde bg-superficie px-6 py-3.5 text-sm font-bold text-principal transition-colors hover:border-acento hover:text-acento"
        >
          Seguir comprando
        </Link>
      </div>
    </div>
  );
}
