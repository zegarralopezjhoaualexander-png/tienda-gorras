"use client";

import { Fragment, useState } from "react";
import DetallePedidoItems from "@/components/DetallePedidoItems";
import EstadoPedidoBadge from "@/components/EstadoPedidoBadge";
import {
  ApiError,
  ESTADOS_PEDIDO,
  ETIQUETAS_ESTADO,
  ETIQUETAS_PAGO,
  formatearFecha,
  formatearPrecio,
  type EstadoPedido,
  type Pedido,
  type PedidosResponse,
} from "@/lib/api";
import { solicitarApi } from "@/lib/cliente";

type Props = {
  pedidosIniciales: Pedido[];
  totalInicial: number;
  errorInicial?: string;
};

export default function GestionPedidos({
  pedidosIniciales,
  totalInicial,
  errorInicial = "",
}: Props) {
  const [pedidos, setPedidos] = useState<Pedido[]>(pedidosIniciales);
  const [total, setTotal] = useState(totalInicial);
  const [estadoFiltro, setEstadoFiltro] = useState<"" | EstadoPedido>("");
  const [cargando, setCargando] = useState(false);
  const [abiertoId, setAbiertoId] = useState<number | null>(null);
  const [ocupadoId, setOcupadoId] = useState<number | null>(null);
  const [error, setError] = useState(errorInicial);
  const [mensaje, setMensaje] = useState("");

  const cargarPedidos = async (filtro: "" | EstadoPedido) => {
    setCargando(true);
    setError("");
    setMensaje("");

    try {
      const params = new URLSearchParams();
      params.set("page", "1");
      params.set("limit", "50");
      if (filtro) {
        params.set("estado", filtro);
      }

      const respuesta = await solicitarApi<PedidosResponse>(
        `/pedidos?${params.toString()}`
      );
      setPedidos(respuesta.data);
      setTotal(respuesta.meta.total);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "No pudieron cargarse los pedidos."
      );
    } finally {
      setCargando(false);
    }
  };

  const cambiarFiltro = (valor: string) => {
    const filtro = valor as "" | EstadoPedido;
    setEstadoFiltro(filtro);
    void cargarPedidos(filtro);
  };

  const actualizarEstado = async (
    pedido: Pedido,
    nuevoEstado: EstadoPedido
  ) => {
    if (nuevoEstado === pedido.estado) {
      return;
    }

    setOcupadoId(pedido.id);
    setError("");
    setMensaje("");

    try {
      const respuesta = await solicitarApi<{ pedido: Pedido }>(
        `/pedidos/${pedido.id}/estado`,
        {
          method: "PATCH",
          body: { estado: nuevoEstado },
        }
      );
      if (estadoFiltro && nuevoEstado !== estadoFiltro) {
        setPedidos((actuales) =>
          actuales.filter((item) => item.id !== pedido.id)
        );
        setTotal((actual) => Math.max(0, actual - 1));
      } else {
        setPedidos((actuales) =>
          actuales.map((item) =>
            item.id === pedido.id ? respuesta.pedido : item
          )
        );
      }
      setMensaje(
        `Pedido #${pedido.id} actualizado a "${ETIQUETAS_ESTADO[nuevoEstado]}".`
      );
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "No se pudo actualizar el estado del pedido."
      );
    } finally {
      setOcupadoId(null);
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-acento">
            Ventas
          </p>
          <h1 className="mt-1 text-3xl font-black tracking-tight text-principal">
            Pedidos
          </h1>
          <p className="mt-1 text-sm text-texto/60">
            {total} pedido{total === 1 ? "" : "s"} registrado
            {total === 1 ? "" : "s"}.
          </p>
        </div>
        <div className="flex w-full flex-col gap-1.5 sm:w-auto">
          <label
            htmlFor="filtro-estado-pedidos"
            className="text-xs font-bold uppercase tracking-[0.12em] text-texto/55"
          >
            Filtrar por estado
          </label>
          <select
            id="filtro-estado-pedidos"
            value={estadoFiltro}
            onChange={(event) => cambiarFiltro(event.target.value)}
            disabled={cargando}
            className="rounded-2xl border border-borde bg-superficie px-4 py-2.5 text-sm font-semibold text-principal focus:border-acento disabled:opacity-60"
          >
            <option value="">Todos</option>
            {ESTADOS_PEDIDO.map((estado) => (
              <option key={estado} value={estado}>
                {ETIQUETAS_ESTADO[estado]}
              </option>
            ))}
          </select>
        </div>
      </header>

      {error && (
        <p
          role="alert"
          className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700"
        >
          {error}
        </p>
      )}

      {mensaje && (
        <p
          role="status"
          className="rounded-2xl border border-green-200 bg-green-50 px-4 py-3 text-sm font-semibold text-green-800"
        >
          {mensaje}
        </p>
      )}

      {cargando && pedidos.length === 0 ? (
        <p className="rounded-3xl border border-borde bg-superficie p-10 text-center text-sm text-texto/60">
          Cargando pedidos...
        </p>
      ) : pedidos.length === 0 ? (
        <div className="rounded-3xl border border-borde bg-superficie p-10 text-center">
          <h2 className="text-lg font-bold text-principal">
            No hay pedidos para mostrar
          </h2>
          <p className="mt-2 text-sm text-texto/65">
            {estadoFiltro
              ? "Prueba con otro estado o selecciona Todos."
              : "Los pedidos nuevos aparecerán aquí."}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-3xl border border-borde bg-superficie shadow-sm">
          <table className="w-full min-w-[860px] text-left text-sm">
            <thead>
              <tr className="border-b border-borde text-xs uppercase tracking-[0.12em] text-texto/55">
                <th className="px-4 py-3 font-bold">Pedido</th>
                <th className="px-4 py-3 font-bold">Cliente</th>
                <th className="px-4 py-3 font-bold">Fecha</th>
                <th className="px-4 py-3 font-bold">Pago</th>
                <th className="px-4 py-3 font-bold">Total</th>
                <th className="px-4 py-3 font-bold">Estado</th>
                <th className="px-4 py-3 text-right font-bold">Detalle</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-borde">
              {pedidos.map((pedido) => {
                const abierto = abiertoId === pedido.id;
                const estadoFinal =
                  pedido.estado === "entregado" ||
                  pedido.estado === "cancelado";

                return (
                  <Fragment key={pedido.id}>
                    <tr>
                      <td className="px-4 py-3 font-black text-principal">
                        #{pedido.id}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-principal">
                          {pedido.usuario?.nombre ?? pedido.nombreContacto}
                        </p>
                        <p className="text-xs text-texto/55">
                          {pedido.usuario?.email ?? pedido.telefono}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-texto/70">
                        {formatearFecha(pedido.fecha)}
                      </td>
                      <td className="px-4 py-3 text-texto/70">
                        {ETIQUETAS_PAGO[pedido.metodoPago] ??
                          pedido.metodoPago}
                      </td>
                      <td className="px-4 py-3 font-bold text-principal">
                        {formatearPrecio(pedido.total)}
                      </td>
                      <td className="px-4 py-3">
                        <EstadoPedidoBadge estado={pedido.estado} />
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() =>
                            setAbiertoId(abierto ? null : pedido.id)
                          }
                          aria-expanded={abierto}
                          className="rounded-full border border-borde px-3 py-1.5 text-xs font-bold text-principal transition-colors hover:border-acento hover:text-acento"
                        >
                          {abierto ? "Ocultar" : "Ver detalle"}
                        </button>
                      </td>
                    </tr>

                    {abierto && (
                      <tr>
                        <td colSpan={7} className="bg-fondo/50 px-4 py-4">
                          <div className="grid gap-4 lg:grid-cols-2">
                            <div className="space-y-3 rounded-2xl border border-borde bg-superficie p-4">
                              <h3 className="text-sm font-black text-principal">
                                Envío
                              </h3>
                              <dl className="space-y-1 text-sm">
                                <div>
                                  <dt className="inline text-texto/55">
                                    Contacto:{" "}
                                  </dt>
                                  <dd className="inline font-semibold text-principal">
                                    {pedido.nombreContacto}
                                  </dd>
                                </div>
                                <div>
                                  <dt className="inline text-texto/55">
                                    Teléfono:{" "}
                                  </dt>
                                  <dd className="inline font-semibold text-principal">
                                    {pedido.telefono}
                                  </dd>
                                </div>
                                <div>
                                  <dt className="inline text-texto/55">
                                    Dirección:{" "}
                                  </dt>
                                  <dd className="inline font-semibold text-principal">
                                    {pedido.direccion}, {pedido.ciudad}
                                  </dd>
                                </div>
                                {pedido.notas && (
                                  <div>
                                    <dt className="inline text-texto/55">
                                      Notas:{" "}
                                    </dt>
                                    <dd className="inline font-semibold text-principal">
                                      {pedido.notas}
                                    </dd>
                                  </div>
                                )}
                                <div>
                                  <dt className="inline text-texto/55">
                                    Cuenta:{" "}
                                  </dt>
                                  <dd className="inline font-semibold text-principal">
                                    {pedido.usuario?.email ??
                                      `Usuario #${pedido.usuarioId}`}
                                  </dd>
                                </div>
                                {pedido.cupon && (
                                  <div>
                                    <dt className="inline text-texto/55">
                                      Cupón:{" "}
                                    </dt>
                                    <dd className="inline font-semibold text-principal">
                                      {pedido.cupon.codigo} (
                                      {pedido.cupon.descuento}%)
                                    </dd>
                                  </div>
                                )}
                              </dl>
                            </div>

                            <div className="space-y-3 rounded-2xl border border-borde bg-superficie p-4">
                              <h3 className="text-sm font-black text-principal">
                                Productos
                              </h3>
                              <DetallePedidoItems detalles={pedido.detalles} />
                              <dl className="space-y-1 border-t border-borde pt-3 text-sm">
                                <div className="flex justify-between">
                                  <dt className="text-texto/60">Subtotal</dt>
                                  <dd className="font-semibold text-principal">
                                    {formatearPrecio(pedido.subtotal)}
                                  </dd>
                                </div>
                                <div className="flex justify-between">
                                  <dt className="text-texto/60">Descuento</dt>
                                  <dd className="font-semibold text-principal">
                                    -{formatearPrecio(pedido.descuento)}
                                  </dd>
                                </div>
                                <div className="flex justify-between text-base">
                                  <dt className="font-black text-principal">
                                    Total
                                  </dt>
                                  <dd className="font-black text-principal">
                                    {formatearPrecio(pedido.total)}
                                  </dd>
                                </div>
                              </dl>
                            </div>
                          </div>

                          <div className="mt-4 flex flex-col gap-2 rounded-2xl border border-borde bg-superficie p-4 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                              <label
                                htmlFor={`estado-pedido-${pedido.id}`}
                                className="block text-sm font-bold text-principal"
                              >
                                Cambiar estado
                              </label>
                              <p className="mt-0.5 text-xs text-texto/55">
                                {estadoFinal
                                  ? "Este pedido está en un estado final y ya no puede modificarse."
                                  : "Al cancelar un pedido se repone el stock de sus variantes."}
                              </p>
                            </div>
                            <select
                              id={`estado-pedido-${pedido.id}`}
                              value={pedido.estado}
                              disabled={
                                ocupadoId === pedido.id || estadoFinal
                              }
                              onChange={(event) =>
                                void actualizarEstado(
                                  pedido,
                                  event.target.value as EstadoPedido
                                )
                              }
                              className="rounded-2xl border border-borde bg-fondo/60 px-4 py-2.5 text-sm font-semibold text-principal focus:border-acento disabled:opacity-60"
                            >
                              {ESTADOS_PEDIDO.map((estado) => (
                                <option key={estado} value={estado}>
                                  {ETIQUETAS_ESTADO[estado]}
                                </option>
                              ))}
                            </select>
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
