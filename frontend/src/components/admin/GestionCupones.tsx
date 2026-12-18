"use client";

import { useState, type FormEvent } from "react";
import { ApiError, type Cupon } from "@/lib/api";
import { solicitarApi } from "@/lib/cliente";

type Props = {
  cuponesIniciales: Cupon[];
  errorInicial?: string;
};

const CLASE_INPUT =
  "w-full rounded-2xl border border-borde bg-fondo/60 px-4 py-2.5 text-sm text-principal placeholder:text-texto/40 focus:border-acento focus:bg-superficie";

export default function GestionCupones({
  cuponesIniciales,
  errorInicial = "",
}: Props) {
  const [cupones, setCupones] = useState<Cupon[]>(cuponesIniciales);
  const [codigo, setCodigo] = useState("");
  const [descuento, setDescuento] = useState("");
  const [creando, setCreando] = useState(false);
  const [ocupadoId, setOcupadoId] = useState<number | null>(null);
  const [error, setError] = useState(errorInicial);
  const [mensaje, setMensaje] = useState("");

  const crearCupon = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setMensaje("");

    const codigoLimpio = codigo.trim();
    const descuentoNumero = Number(descuento);

    if (codigoLimpio.length < 3) {
      setError("El código debe tener al menos 3 caracteres.");
      return;
    }

    if (
      !Number.isInteger(descuentoNumero) ||
      descuentoNumero < 1 ||
      descuentoNumero > 90
    ) {
      setError("El descuento debe ser un entero entre 1 y 90.");
      return;
    }

    setCreando(true);
    try {
      const respuesta = await solicitarApi<{ cupon: Cupon }>("/cupones", {
        method: "POST",
        body: { codigo: codigoLimpio, descuento: descuentoNumero },
      });
      setCupones((actuales) => [...actuales, respuesta.cupon]);
      setCodigo("");
      setDescuento("");
      setMensaje(`Cupón ${respuesta.cupon.codigo} creado.`);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "No se pudo crear el cupón."
      );
    } finally {
      setCreando(false);
    }
  };

  const cambiarEstado = async (cupon: Cupon) => {
    setOcupadoId(cupon.id);
    setError("");
    setMensaje("");

    try {
      const respuesta = await solicitarApi<{ cupon: Cupon }>(
        `/cupones/${cupon.id}`,
        {
          method: "PATCH",
          body: { activo: !cupon.activo },
        }
      );
      setCupones((actuales) =>
        actuales.map((item) =>
          item.id === cupon.id ? respuesta.cupon : item
        )
      );
      setMensaje(
        respuesta.cupon.activo
          ? `Cupón ${respuesta.cupon.codigo} activado.`
          : `Cupón ${respuesta.cupon.codigo} desactivado.`
      );
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "No se pudo cambiar el estado del cupón."
      );
    } finally {
      setOcupadoId(null);
    }
  };

  return (
    <div className="space-y-6">
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-acento">
          Promociones
        </p>
        <h1 className="mt-1 text-3xl font-black tracking-tight text-principal">
          Cupones
        </h1>
      </header>

      <form
        onSubmit={crearCupon}
        noValidate
        className="rounded-3xl border border-borde bg-superficie p-5 shadow-sm"
      >
        <h2 className="text-lg font-black text-principal">Nuevo cupón</h2>
        <p className="mt-1 text-sm text-texto/60">
          El código se guarda en mayúsculas. El descuento es un porcentaje
          entero entre 1 y 90.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-[1.4fr_0.8fr_auto] sm:items-end">
          <div className="space-y-1.5">
            <label
              htmlFor="cupon-codigo"
              className="block text-sm font-bold text-principal"
            >
              Código
            </label>
            <input
              id="cupon-codigo"
              type="text"
              maxLength={50}
              value={codigo}
              onChange={(event) => setCodigo(event.target.value)}
              className={CLASE_INPUT}
              placeholder="VERANO2026"
            />
          </div>
          <div className="space-y-1.5">
            <label
              htmlFor="cupon-descuento"
              className="block text-sm font-bold text-principal"
            >
              Descuento (%)
            </label>
            <input
              id="cupon-descuento"
              type="number"
              min={1}
              max={90}
              step={1}
              value={descuento}
              onChange={(event) => setDescuento(event.target.value)}
              className={CLASE_INPUT}
              placeholder="10"
            />
          </div>
          <button
            type="submit"
            disabled={creando}
            className="rounded-full bg-principal px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-principal/90 disabled:opacity-60"
          >
            {creando ? "Creando..." : "Crear cupón"}
          </button>
        </div>
      </form>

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

      {cupones.length === 0 ? (
        <div className="rounded-3xl border border-borde bg-superficie p-10 text-center">
          <h2 className="text-lg font-bold text-principal">
            Aún no hay cupones
          </h2>
          <p className="mt-2 text-sm text-texto/65">
            Crea el primer cupón con el formulario de arriba.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-3xl border border-borde bg-superficie shadow-sm">
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead>
              <tr className="border-b border-borde text-xs uppercase tracking-[0.12em] text-texto/55">
                <th className="px-4 py-3 font-bold">Código</th>
                <th className="px-4 py-3 font-bold">Descuento</th>
                <th className="px-4 py-3 font-bold">Estado</th>
                <th className="px-4 py-3 text-right font-bold">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-borde">
              {cupones.map((cupon) => (
                <tr key={cupon.id}>
                  <td className="px-4 py-3 font-black tracking-wide text-principal">
                    {cupon.codigo}
                  </td>
                  <td className="px-4 py-3 font-semibold text-principal">
                    {cupon.descuento}%
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex rounded-full border px-3 py-1 text-xs font-bold ${
                        cupon.activo
                          ? "border-green-200 bg-green-50 text-green-800"
                          : "border-borde bg-fondo text-texto/60"
                      }`}
                    >
                      {cupon.activo ? "Activo" : "Inactivo"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => void cambiarEstado(cupon)}
                      disabled={ocupadoId === cupon.id}
                      className={`rounded-full border px-3 py-1.5 text-xs font-bold transition-colors disabled:opacity-60 ${
                        cupon.activo
                          ? "border-red-200 text-red-600 hover:bg-red-50"
                          : "border-green-200 text-green-700 hover:bg-green-50"
                      }`}
                    >
                      {ocupadoId === cupon.id
                        ? "..."
                        : cupon.activo
                          ? "Desactivar"
                          : "Activar"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
