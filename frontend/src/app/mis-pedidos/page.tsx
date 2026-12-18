import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import DetallePedidoItems from "@/components/DetallePedidoItems";
import EstadoPedidoBadge from "@/components/EstadoPedidoBadge";
import {
  ETIQUETAS_PAGO,
  formatearFecha,
  formatearPrecio,
  type PedidosResponse,
} from "@/lib/api";
import { crearMetadata } from "@/lib/seo";
import {
  fetchBackendConSesion,
  leerMensajeError,
  obtenerSesion,
} from "@/lib/servidor";

export const dynamic = "force-dynamic";

export const metadata: Metadata = crearMetadata({
  titulo: "Mis pedidos",
  descripcion: "Consulta el estado y detalle de tus pedidos.",
  ruta: "/mis-pedidos",
  indexar: false,
});

const LIMITE = 5;

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function MisPedidosPage({ searchParams }: Props) {
  const usuario = await obtenerSesion();

  if (!usuario) {
    redirect("/login?next=/mis-pedidos");
  }

  const params = await searchParams;
  const pageParam = Number.parseInt(
    Array.isArray(params.page) ? params.page[0] : params.page ?? "1",
    10
  );
  const page = Number.isInteger(pageParam) && pageParam > 0 ? pageParam : 1;

  let resultado: PedidosResponse | null = null;
  let errorCarga = "";

  const response = await fetchBackendConSesion(
    `/api/pedidos/mis-pedidos?page=${page}&limit=${LIMITE}`
  );

  if (!response.ok) {
    errorCarga = await leerMensajeError(
      response,
      "No pudimos cargar tus pedidos en este momento."
    );
  } else {
    resultado = (await response.json()) as PedidosResponse;
  }

  const totalPaginas = resultado
    ? Math.max(1, Math.ceil(resultado.meta.total / resultado.meta.limit))
    : 1;

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <header className="mb-8 space-y-2">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-acento">
          Hola, {usuario.nombre}
        </p>
        <h1 className="text-3xl font-black tracking-tight text-principal sm:text-4xl">
          Mis pedidos
        </h1>
      </header>

      {errorCarga ? (
        <div
          role="alert"
          className="rounded-3xl border border-red-200 bg-red-50 p-6 text-sm font-semibold text-red-700"
        >
          {errorCarga}
        </div>
      ) : !resultado || resultado.data.length === 0 ? (
        <div className="rounded-3xl border border-borde bg-superficie p-10 text-center">
          <h2 className="text-xl font-bold text-principal">
            Todavía no tienes pedidos
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-texto/65">
            Cuando realices tu primera compra podrás ver aquí el estado y el
            detalle de tus pedidos.
          </p>
          <Link
            href="/productos"
            className="mt-6 inline-flex rounded-full bg-principal px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-principal/90"
          >
            Ver productos
          </Link>
        </div>
      ) : (
        <>
          <div className="space-y-5">
            {resultado.data.map((pedido) => (
              <article
                key={pedido.id}
                className="rounded-3xl border border-borde bg-superficie p-5 shadow-sm sm:p-6"
              >
                <header className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-black text-principal">
                      Pedido #{pedido.id}
                    </h2>
                    <p className="mt-1 text-xs text-texto/55">
                      {formatearFecha(pedido.fecha)} ·{" "}
                      {ETIQUETAS_PAGO[pedido.metodoPago]}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <EstadoPedidoBadge estado={pedido.estado} />
                    <p className="text-lg font-black text-principal">
                      {formatearPrecio(pedido.total)}
                    </p>
                  </div>
                </header>

                <div className="mt-4 border-t border-borde pt-4">
                  <DetallePedidoItems detalles={pedido.detalles} />
                </div>

                <footer className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-borde pt-4 text-sm">
                  <p className="text-texto/65">
                    Envío a {pedido.ciudad} · {pedido.direccion}
                  </p>
                  <Link
                    href={`/pedido/${pedido.id}/gracias`}
                    className="font-bold text-principal transition-colors hover:text-acento"
                  >
                    Ver comprobante y pago →
                  </Link>
                </footer>
              </article>
            ))}
          </div>

          {totalPaginas > 1 && (
            <nav
              aria-label="Paginación de pedidos"
              className="mt-8 flex items-center justify-center gap-3"
            >
              {page > 1 ? (
                <Link
                  href={`/mis-pedidos?page=${page - 1}`}
                  className="rounded-full border border-borde bg-superficie px-5 py-2.5 text-sm font-semibold text-principal transition-colors hover:border-acento hover:text-acento"
                >
                  ← Anterior
                </Link>
              ) : (
                <span
                  aria-disabled="true"
                  className="cursor-not-allowed rounded-full border border-borde/60 px-5 py-2.5 text-sm font-semibold text-texto/30"
                >
                  ← Anterior
                </span>
              )}
              <span className="text-sm font-semibold text-texto/70">
                {page} / {totalPaginas}
              </span>
              {page < totalPaginas ? (
                <Link
                  href={`/mis-pedidos?page=${page + 1}`}
                  className="rounded-full border border-borde bg-superficie px-5 py-2.5 text-sm font-semibold text-principal transition-colors hover:border-acento hover:text-acento"
                >
                  Siguiente →
                </Link>
              ) : (
                <span
                  aria-disabled="true"
                  className="cursor-not-allowed rounded-full border border-borde/60 px-5 py-2.5 text-sm font-semibold text-texto/30"
                >
                  Siguiente →
                </span>
              )}
            </nav>
          )}
        </>
      )}
    </div>
  );
}
