"use client";

import { Fragment, useState, type FormEvent } from "react";
import {
  ApiError,
  ESTADOS_RECLAMO,
  ETIQUETAS_ESTADO_RECLAMO,
  ETIQUETAS_TIPO_RECLAMO,
  formatearFecha,
  formatearNumeroHojaReclamo,
  formatearPrecio,
  type EstadoReclamo,
  type Reclamo,
  type ReclamosResponse,
} from "@/lib/api";
import { solicitarApi } from "@/lib/cliente";

type Props = {
  reclamosIniciales: Reclamo[];
  totalInicial: number;
  errorInicial?: string;
};

const ESTILOS_ESTADO: Record<EstadoReclamo, string> = {
  pendiente: "border-amber-200 bg-amber-50 text-amber-800",
  atendido: "border-green-200 bg-green-50 text-green-800",
};

function EstadoReclamoBadge({ estado }: { estado: EstadoReclamo }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full border px-3 py-1 text-xs font-bold ${ESTILOS_ESTADO[estado]}`}
    >
      {ETIQUETAS_ESTADO_RECLAMO[estado]}
    </span>
  );
}

export default function GestionReclamos({
  reclamosIniciales,
  totalInicial,
  errorInicial = "",
}: Props) {
  const [reclamos, setReclamos] = useState<Reclamo[]>(reclamosIniciales);
  const [total, setTotal] = useState(totalInicial);
  const [estadoFiltro, setEstadoFiltro] = useState<"" | EstadoReclamo>("");
  const [cargando, setCargando] = useState(false);
  const [abiertoId, setAbiertoId] = useState<number | null>(null);
  const [respuestas, setRespuestas] = useState<Record<number, string>>({});
  const [ocupadoId, setOcupadoId] = useState<number | null>(null);
  const [error, setError] = useState(errorInicial);
  const [mensaje, setMensaje] = useState("");

  const cargarReclamos = async (filtro: "" | EstadoReclamo) => {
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

      const respuesta = await solicitarApi<ReclamosResponse>(
        `/reclamos?${params.toString()}`
      );
      setReclamos(respuesta.data);
      setTotal(respuesta.meta.total);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "No pudieron cargarse los reclamos."
      );
    } finally {
      setCargando(false);
    }
  };

  const cambiarFiltro = (valor: string) => {
    const filtro = valor as "" | EstadoReclamo;
    setEstadoFiltro(filtro);
    setAbiertoId(null);
    void cargarReclamos(filtro);
  };

  const responder = async (
    event: FormEvent<HTMLFormElement>,
    reclamo: Reclamo
  ) => {
    event.preventDefault();
    const texto = (respuestas[reclamo.id] ?? reclamo.respuesta ?? "").trim();

    if (texto.length < 5) {
      setError("La respuesta debe tener al menos 5 caracteres.");
      return;
    }
    if (texto.length > 2000) {
      setError("La respuesta no puede superar los 2000 caracteres.");
      return;
    }

    setOcupadoId(reclamo.id);
    setError("");
    setMensaje("");

    try {
      const respuesta = await solicitarApi<{ reclamo: Reclamo }>(
        `/reclamos/${reclamo.id}`,
        {
          method: "PATCH",
          body: { respuesta: texto },
        }
      );

      if (estadoFiltro && respuesta.reclamo.estado !== estadoFiltro) {
        setReclamos((actuales) =>
          actuales.filter((item) => item.id !== reclamo.id)
        );
        setTotal((actual) => Math.max(0, actual - 1));
        setAbiertoId(null);
      } else {
        setReclamos((actuales) =>
          actuales.map((item) =>
            item.id === reclamo.id ? respuesta.reclamo : item
          )
        );
        setRespuestas((actuales) => ({
          ...actuales,
          [reclamo.id]: respuesta.reclamo.respuesta ?? texto,
        }));
      }

      setMensaje(
        `Respuesta registrada para la hoja ${
          respuesta.reclamo.numeroHoja ??
          formatearNumeroHojaReclamo(reclamo.id)
        }.`
      );
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "No se pudo guardar la respuesta del reclamo."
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
            Atención al consumidor
          </p>
          <h1 className="mt-1 text-3xl font-black tracking-tight text-principal">
            Libro de Reclamaciones
          </h1>
          <p className="mt-1 text-sm text-texto/60">
            {total} {total === 1 ? "reclamo registrado" : "reclamos registrados"}.
          </p>
        </div>
        <div className="flex w-full flex-col gap-1.5 sm:w-auto">
          <label
            htmlFor="filtro-estado-reclamos"
            className="text-xs font-bold uppercase tracking-[0.12em] text-texto/55"
          >
            Filtrar por estado
          </label>
          <select
            id="filtro-estado-reclamos"
            value={estadoFiltro}
            onChange={(event) => cambiarFiltro(event.target.value)}
            disabled={cargando}
            className="rounded-2xl border border-borde bg-superficie px-4 py-2.5 text-sm font-semibold text-principal focus:border-acento disabled:opacity-60"
          >
            <option value="">Todos</option>
            {ESTADOS_RECLAMO.map((estado) => (
              <option key={estado} value={estado}>
                {ETIQUETAS_ESTADO_RECLAMO[estado]}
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

      {cargando && reclamos.length === 0 ? (
        <p className="rounded-3xl border border-borde bg-superficie p-10 text-center text-sm text-texto/60">
          Cargando reclamos...
        </p>
      ) : reclamos.length === 0 ? (
        <div className="rounded-3xl border border-borde bg-superficie p-10 text-center">
          <h2 className="text-lg font-bold text-principal">
            No hay reclamos para mostrar
          </h2>
          <p className="mt-2 text-sm text-texto/65">
            {estadoFiltro
              ? "Prueba con otro estado o selecciona Todos."
              : "Los reclamos enviados desde el sitio aparecerán aquí."}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-3xl border border-borde bg-superficie shadow-sm">
          <table className="w-full min-w-[860px] text-left text-sm">
            <thead>
              <tr className="border-b border-borde text-xs uppercase tracking-[0.12em] text-texto/55">
                <th className="px-4 py-3 font-bold">Hoja</th>
                <th className="px-4 py-3 font-bold">Tipo</th>
                <th className="px-4 py-3 font-bold">Consumidor</th>
                <th className="px-4 py-3 font-bold">Fecha</th>
                <th className="px-4 py-3 font-bold">Estado</th>
                <th className="px-4 py-3 text-right font-bold">Detalle</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-borde">
              {reclamos.map((reclamo) => {
                const abierto = abiertoId === reclamo.id;
                const borrador =
                  respuestas[reclamo.id] ?? reclamo.respuesta ?? "";

                return (
                  <Fragment key={reclamo.id}>
                    <tr>
                      <td className="px-4 py-3 font-black text-principal">
                        {reclamo.numeroHoja ??
                          formatearNumeroHojaReclamo(reclamo.id)}
                      </td>
                      <td className="px-4 py-3 text-texto/75">
                        {ETIQUETAS_TIPO_RECLAMO[reclamo.tipo] ?? reclamo.tipo}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-principal">
                          {reclamo.nombre}
                        </p>
                        <p className="text-xs text-texto/55">
                          {reclamo.email}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-texto/70">
                        {formatearFecha(reclamo.fecha)}
                      </td>
                      <td className="px-4 py-3">
                        <EstadoReclamoBadge estado={reclamo.estado} />
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() =>
                            setAbiertoId(abierto ? null : reclamo.id)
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
                        <td colSpan={6} className="bg-fondo/50 px-4 py-4">
                          <div className="grid gap-4 lg:grid-cols-2">
                            <section className="space-y-3 rounded-2xl border border-borde bg-superficie p-4">
                              <h3 className="text-sm font-black text-principal">
                                Datos del consumidor
                              </h3>
                              <dl className="space-y-1.5 text-sm">
                                <div>
                                  <dt className="text-texto/55">Nombre</dt>
                                  <dd className="font-semibold text-principal">
                                    {reclamo.nombre}
                                  </dd>
                                </div>
                                <div>
                                  <dt className="text-texto/55">
                                    Documento
                                  </dt>
                                  <dd className="font-semibold text-principal">
                                    {reclamo.documento}
                                  </dd>
                                </div>
                                <div>
                                  <dt className="text-texto/55">Teléfono</dt>
                                  <dd className="font-semibold text-principal">
                                    {reclamo.telefono}
                                  </dd>
                                </div>
                                <div>
                                  <dt className="text-texto/55">
                                    Correo electrónico
                                  </dt>
                                  <dd className="break-all font-semibold text-principal">
                                    {reclamo.email}
                                  </dd>
                                </div>
                                <div>
                                  <dt className="text-texto/55">Dirección</dt>
                                  <dd className="font-semibold text-principal">
                                    {reclamo.direccion}
                                  </dd>
                                </div>
                              </dl>
                            </section>

                            <section className="space-y-3 rounded-2xl border border-borde bg-superficie p-4">
                              <h3 className="text-sm font-black text-principal">
                                Detalle del reclamo
                              </h3>
                              <dl className="space-y-1.5 text-sm">
                                <div>
                                  <dt className="text-texto/55">
                                    Bien contratado
                                  </dt>
                                  <dd className="font-semibold text-principal">
                                    {reclamo.bienContratado}
                                  </dd>
                                </div>
                                <div>
                                  <dt className="text-texto/55">Monto</dt>
                                  <dd className="font-semibold text-principal">
                                    {reclamo.monto === null ||
                                    reclamo.monto === undefined
                                      ? "No indicado"
                                      : formatearPrecio(reclamo.monto)}
                                  </dd>
                                </div>
                                <div>
                                  <dt className="text-texto/55">
                                    Hechos relatados
                                  </dt>
                                  <dd className="whitespace-pre-line leading-6 text-principal">
                                    {reclamo.detalle}
                                  </dd>
                                </div>
                                <div>
                                  <dt className="text-texto/55">
                                    Pedido del consumidor
                                  </dt>
                                  <dd className="whitespace-pre-line leading-6 text-principal">
                                    {reclamo.pedidoDeseado}
                                  </dd>
                                </div>
                              </dl>
                            </section>
                          </div>

                          {reclamo.estado === "atendido" &&
                            reclamo.fechaRespuesta && (
                              <p className="mt-4 rounded-2xl border border-green-200 bg-green-50 px-4 py-3 text-xs font-semibold text-green-800">
                                Atendido el {formatearFecha(reclamo.fechaRespuesta)}
                                {reclamo.respuesta
                                  ? " · Puedes editar la respuesta guardada."
                                  : ""}
                              </p>
                            )}

                          <form
                            onSubmit={(event) => void responder(event, reclamo)}
                            className="mt-4 space-y-3 rounded-2xl border border-borde bg-superficie p-4"
                          >
                            <div className="space-y-1.5">
                              <label
                                htmlFor={`respuesta-reclamo-${reclamo.id}`}
                                className="block text-sm font-bold text-principal"
                              >
                                Respuesta al consumidor *
                              </label>
                              <textarea
                                id={`respuesta-reclamo-${reclamo.id}`}
                                rows={4}
                                maxLength={2000}
                                value={borrador}
                                onChange={(event) =>
                                  setRespuestas((actuales) => ({
                                    ...actuales,
                                    [reclamo.id]: event.target.value,
                                  }))
                                }
                                disabled={ocupadoId === reclamo.id}
                                aria-describedby={`ayuda-respuesta-reclamo-${reclamo.id}`}
                                className="w-full rounded-2xl border border-borde bg-fondo/60 px-4 py-3 text-sm text-principal placeholder:text-texto/50 focus:border-acento focus:bg-superficie disabled:opacity-60"
                                placeholder="Explica la solución adoptada y los plazos de atención al consumidor."
                              />
                              <p
                                id={`ayuda-respuesta-reclamo-${reclamo.id}`}
                                className="text-xs text-texto/55"
                              >
                                Entre 5 y 2000 caracteres. Al guardar, la hoja
                                se marcará como atendida.
                              </p>
                            </div>
                            <button
                              type="submit"
                              disabled={ocupadoId === reclamo.id}
                              className="inline-flex items-center justify-center rounded-full bg-principal px-5 py-2.5 text-xs font-bold text-white transition-colors hover:bg-principal/90 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                              {ocupadoId === reclamo.id
                                ? "Guardando..."
                                : reclamo.estado === "atendido"
                                  ? "Actualizar respuesta"
                                  : "Registrar respuesta y marcar atendido"}
                            </button>
                          </form>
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
