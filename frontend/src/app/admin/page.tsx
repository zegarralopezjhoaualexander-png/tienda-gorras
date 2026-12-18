import type { Metadata } from "next";
import Link from "next/link";
import {
  ESTADOS_PEDIDO,
  ETIQUETAS_ESTADO,
  formatearPrecio,
  type ResumenAdmin,
} from "@/lib/api";
import { crearMetadata } from "@/lib/seo";
import { fetchBackendConSesion, leerMensajeError } from "@/lib/servidor";

export const dynamic = "force-dynamic";

export const metadata: Metadata = crearMetadata({
  titulo: "Panel admin",
  descripcion: "Resumen de ventas, pedidos y stock de la tienda.",
  ruta: "/admin",
  indexar: false,
});

export default async function AdminPage() {
  const response = await fetchBackendConSesion("/api/admin/resumen");
  let resumen: ResumenAdmin | null = null;
  let error = "";

  if (!response.ok) {
    error = await leerMensajeError(
      response,
      "No pudimos cargar el resumen del panel."
    );
  } else {
    const data = (await response.json()) as { resumen: ResumenAdmin };
    resumen = data.resumen;
  }

  if (error || !resumen) {
    return (
      <div className="space-y-4">
        <h1 className="text-3xl font-black tracking-tight text-principal">
          Resumen
        </h1>
        <p
          role="alert"
          className="rounded-3xl border border-red-200 bg-red-50 p-5 text-sm font-semibold text-red-700"
        >
          {error || "No pudimos cargar el resumen del panel."}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-acento">
          Tablero
        </p>
        <h1 className="text-3xl font-black tracking-tight text-principal">
          Resumen de la tienda
        </h1>
      </header>

      <div className="grid gap-4 sm:grid-cols-3">
        <article className="rounded-3xl border border-borde bg-superficie p-5 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-texto/55">
            Ventas totales
          </p>
          <p className="mt-2 text-2xl font-black text-principal">
            {formatearPrecio(resumen.ventasTotales)}
          </p>
          <p className="mt-1 text-xs text-texto/55">
            Pedidos no cancelados
          </p>
        </article>
        <article className="rounded-3xl border border-borde bg-superficie p-5 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-texto/55">
            Pedidos
          </p>
          <p className="mt-2 text-2xl font-black text-principal">
            {resumen.totalPedidos}
          </p>
          <p className="mt-1 text-xs text-texto/55">Total registrados</p>
        </article>
        <article className="rounded-3xl border border-borde bg-superficie p-5 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-texto/55">
            Productos activos
          </p>
          <p className="mt-2 text-2xl font-black text-principal">
            {resumen.productosActivos}
          </p>
          <p className="mt-1 text-xs text-texto/55">
            Visibles en la tienda
          </p>
        </article>
      </div>

      <section className="rounded-3xl border border-borde bg-superficie p-5 shadow-sm sm:p-6">
        <h2 className="text-lg font-black text-principal">
          Pedidos por estado
        </h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {ESTADOS_PEDIDO.map((estado) => (
            <div
              key={estado}
              className="rounded-2xl border border-borde bg-fondo/50 p-4"
            >
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-texto/55">
                {ETIQUETAS_ESTADO[estado]}
              </p>
              <p className="mt-1 text-2xl font-black text-principal">
                {resumen.pedidosPorEstado[estado] ?? 0}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-3xl border border-borde bg-superficie p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-black text-principal">
              Alertas de stock bajo
            </h2>
            <p className="mt-1 text-sm text-texto/60">
              Variantes con 3 unidades o menos disponibles.
            </p>
          </div>
          <Link
            href="/admin/productos"
            className="text-sm font-bold text-principal transition-colors hover:text-acento"
          >
            Gestionar productos →
          </Link>
        </div>

        {resumen.stockBajo.length === 0 ? (
          <p className="mt-5 rounded-2xl border border-borde bg-fondo/50 p-5 text-sm text-texto/65">
            No hay variantes con stock bajo en este momento.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[520px] text-left text-sm">
              <thead>
                <tr className="border-b border-borde text-xs uppercase tracking-[0.12em] text-texto/55">
                  <th className="py-3 pr-4 font-bold">Producto</th>
                  <th className="py-3 pr-4 font-bold">Variante</th>
                  <th className="py-3 text-right font-bold">Stock</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-borde">
                {resumen.stockBajo.map((variante) => (
                  <tr key={variante.id}>
                    <td className="py-3 pr-4 font-semibold text-principal">
                      {variante.producto.nombre}
                    </td>
                    <td className="py-3 pr-4 text-texto/70">
                      {variante.color}
                      {variante.talla ? ` · ${variante.talla}` : ""}
                    </td>
                    <td className="py-3 text-right font-bold text-red-600">
                      {variante.stock}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
