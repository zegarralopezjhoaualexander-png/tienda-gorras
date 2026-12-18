"use client";

import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCarrito } from "@/components/CartProvider";
import {
  ApiError,
  ETIQUETAS_PAGO,
  METODOS_PAGO,
  aCentimos,
  centimosAPrecio,
  formatearPrecio,
  type MetodoPago,
  type Pedido,
  type Usuario,
} from "@/lib/api";
import { solicitarApi } from "@/lib/cliente";

type ErroresEnvio = {
  nombre?: string;
  telefono?: string;
  direccion?: string;
  ciudad?: string;
};

type CuponAplicado = {
  codigo: string;
  descuento: number;
};

const CLASE_INPUT =
  "w-full rounded-2xl border border-borde bg-fondo/60 px-4 py-3 text-sm text-principal placeholder:text-texto/40 focus:border-acento focus:bg-superficie";

export default function CheckoutForm({ usuario }: { usuario: Usuario }) {
  const router = useRouter();
  const { items, cargado, subtotalReferencia, vaciar } = useCarrito();
  const [nombre, setNombre] = useState(usuario.nombre);
  const [telefono, setTelefono] = useState("");
  const [direccion, setDireccion] = useState("");
  const [ciudad, setCiudad] = useState("");
  const [notas, setNotas] = useState("");
  const [metodoPago, setMetodoPago] = useState<MetodoPago>("yape");
  const [cuponCodigo, setCuponCodigo] = useState("");
  const [cuponAplicado, setCuponAplicado] = useState<CuponAplicado | null>(
    null
  );
  const [cuponError, setCuponError] = useState("");
  const [cuponCargando, setCuponCargando] = useState(false);
  const [errores, setErrores] = useState<ErroresEnvio>({});
  const [errorGeneral, setErrorGeneral] = useState("");
  const [enviando, setEnviando] = useState(false);

  const resumen = useMemo(() => {
    const subtotalCentimos = aCentimos(subtotalReferencia);
    const descuentoCentimos = cuponAplicado
      ? Math.round((subtotalCentimos * cuponAplicado.descuento) / 100)
      : 0;
    const totalCentimos = Math.max(0, subtotalCentimos - descuentoCentimos);

    return {
      subtotal: centimosAPrecio(subtotalCentimos),
      descuento: centimosAPrecio(descuentoCentimos),
      total: centimosAPrecio(totalCentimos),
    };
  }, [subtotalReferencia, cuponAplicado]);

  const validarCupon = async () => {
    const codigo = cuponCodigo.trim();
    setCuponError("");

    if (!codigo) {
      setCuponError("Ingresa un código de cupón.");
      return;
    }

    setCuponCargando(true);

    try {
      const cupon = await solicitarApi<CuponAplicado>("/cupones/validar", {
        method: "POST",
        body: { codigo },
      });
      setCuponAplicado(cupon);
      setCuponCodigo(cupon.codigo);
    } catch (error) {
      setCuponAplicado(null);
      setCuponError(
        error instanceof ApiError
          ? error.message
          : "No se pudo validar el cupón. Intenta nuevamente."
      );
    } finally {
      setCuponCargando(false);
    }
  };

  const quitarCupon = () => {
    setCuponAplicado(null);
    setCuponCodigo("");
    setCuponError("");
  };

  const validarEnvio = (): ErroresEnvio => {
    const nuevos: ErroresEnvio = {};
    if (nombre.trim().length < 2) {
      nuevos.nombre = "Ingresa el nombre de contacto (mínimo 2 caracteres).";
    }
    if (telefono.trim().length < 6) {
      nuevos.telefono = "Ingresa un teléfono válido (mínimo 6 dígitos).";
    }
    if (direccion.trim().length < 5) {
      nuevos.direccion = "Ingresa una dirección completa.";
    }
    if (ciudad.trim().length < 2) {
      nuevos.ciudad = "Ingresa tu ciudad.";
    }
    return nuevos;
  };

  const confirmarPedido = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorGeneral("");

    if (items.length === 0) {
      setErrorGeneral("Tu carrito está vacío. Agrega productos para continuar.");
      return;
    }

    const nuevosErrores = validarEnvio();
    setErrores(nuevosErrores);
    if (Object.keys(nuevosErrores).length > 0) {
      return;
    }

    setEnviando(true);

    try {
      const respuesta = await solicitarApi<{ pedido: Pedido }>("/pedidos", {
        method: "POST",
        body: {
          items: items.map((item) => ({
            varianteId: item.varianteId,
            cantidad: item.cantidad,
          })),
          cuponCodigo: cuponAplicado?.codigo,
          envio: {
            nombre: nombre.trim(),
            telefono: telefono.trim(),
            direccion: direccion.trim(),
            ciudad: ciudad.trim(),
            notas: notas.trim() || undefined,
          },
          metodoPago,
        },
      });

      vaciar();
      router.push(`/pedido/${respuesta.pedido.id}/gracias`);
      router.refresh();
    } catch (error) {
      if (error instanceof ApiError) {
        setErrorGeneral(error.message);
        if (error.message.toLowerCase().includes("cupón")) {
          setCuponError(error.message);
        }
      } else {
        setErrorGeneral(
          "No pudimos crear tu pedido. Intenta nuevamente en unos minutos."
        );
      }
    } finally {
      setEnviando(false);
    }
  };

  if (!cargado) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="rounded-3xl border border-borde bg-superficie p-8 text-center text-sm text-texto/60"
      >
        Cargando tu carrito...
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="rounded-3xl border border-borde bg-superficie p-10 text-center">
        <h2 className="text-xl font-bold text-principal">
          No hay productos en tu carrito
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-texto/65">
          Agrega productos antes de pasar al checkout.
        </p>
        <Link
          href="/productos"
          className="mt-6 inline-flex rounded-full bg-principal px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-principal/90"
        >
          Ver productos
        </Link>
      </div>
    );
  }

  return (
    <form
      onSubmit={confirmarPedido}
      noValidate
      className="grid gap-8 lg:grid-cols-[1.4fr_0.9fr] lg:items-start"
    >
      <div className="space-y-6">
        <section className="rounded-3xl border border-borde bg-superficie p-5 shadow-sm sm:p-6">
          <h2 className="text-lg font-black text-principal">
            Datos de envío
          </h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <label
                htmlFor="envio-nombre"
                className="block text-sm font-bold text-principal"
              >
                Nombre de contacto
              </label>
              <input
                id="envio-nombre"
                type="text"
                autoComplete="name"
                value={nombre}
                onChange={(event) => setNombre(event.target.value)}
                aria-invalid={Boolean(errores.nombre)}
                aria-describedby={
                  errores.nombre ? "error-envio-nombre" : undefined
                }
                className={CLASE_INPUT}
              />
              {errores.nombre && (
                <p
                  id="error-envio-nombre"
                  className="text-sm font-semibold text-red-600"
                >
                  {errores.nombre}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="envio-telefono"
                className="block text-sm font-bold text-principal"
              >
                Teléfono
              </label>
              <input
                id="envio-telefono"
                type="tel"
                autoComplete="tel"
                value={telefono}
                onChange={(event) => setTelefono(event.target.value)}
                aria-invalid={Boolean(errores.telefono)}
                aria-describedby={
                  errores.telefono ? "error-envio-telefono" : undefined
                }
                className={CLASE_INPUT}
                placeholder="Ej. 999 888 777"
              />
              {errores.telefono && (
                <p
                  id="error-envio-telefono"
                  className="text-sm font-semibold text-red-600"
                >
                  {errores.telefono}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="envio-ciudad"
                className="block text-sm font-bold text-principal"
              >
                Ciudad
              </label>
              <input
                id="envio-ciudad"
                type="text"
                autoComplete="address-level2"
                value={ciudad}
                onChange={(event) => setCiudad(event.target.value)}
                aria-invalid={Boolean(errores.ciudad)}
                aria-describedby={
                  errores.ciudad ? "error-envio-ciudad" : undefined
                }
                className={CLASE_INPUT}
                placeholder="Ej. Lima"
              />
              {errores.ciudad && (
                <p
                  id="error-envio-ciudad"
                  className="text-sm font-semibold text-red-600"
                >
                  {errores.ciudad}
                </p>
              )}
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label
                htmlFor="envio-direccion"
                className="block text-sm font-bold text-principal"
              >
                Dirección
              </label>
              <input
                id="envio-direccion"
                type="text"
                autoComplete="street-address"
                value={direccion}
                onChange={(event) => setDireccion(event.target.value)}
                aria-invalid={Boolean(errores.direccion)}
                aria-describedby={
                  errores.direccion ? "error-envio-direccion" : undefined
                }
                className={CLASE_INPUT}
                placeholder="Avenida, calle, número y referencia"
              />
              {errores.direccion && (
                <p
                  id="error-envio-direccion"
                  className="text-sm font-semibold text-red-600"
                >
                  {errores.direccion}
                </p>
              )}
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label
                htmlFor="envio-notas"
                className="block text-sm font-bold text-principal"
              >
                Notas (opcional)
              </label>
              <textarea
                id="envio-notas"
                rows={3}
                maxLength={500}
                value={notas}
                onChange={(event) => setNotas(event.target.value)}
                className={CLASE_INPUT}
                placeholder="Indicaciones adicionales para la entrega"
              />
            </div>
          </div>
        </section>

        <section className="rounded-3xl border border-borde bg-superficie p-5 shadow-sm sm:p-6">
          <h2 className="text-lg font-black text-principal">
            Método de pago
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {METODOS_PAGO.map((metodo) => (
              <label
                key={metodo}
                className={`flex cursor-pointer items-center gap-3 rounded-2xl border p-4 text-sm font-bold text-principal transition-colors ${
                  metodoPago === metodo
                    ? "border-acento bg-acento/5"
                    : "border-borde hover:border-acento"
                }`}
              >
                <input
                  type="radio"
                  name="metodoPago"
                  value={metodo}
                  checked={metodoPago === metodo}
                  onChange={() => setMetodoPago(metodo)}
                  className="h-4 w-4 accent-[var(--acento)]"
                />
                {ETIQUETAS_PAGO[metodo]}
              </label>
            ))}
          </div>
          <p className="mt-4 text-xs leading-5 text-texto/60">
            Las instrucciones de pago se mostrarán al confirmar tu pedido.
          </p>
        </section>
      </div>

      <aside className="space-y-5 rounded-3xl border border-borde bg-superficie p-5 shadow-[var(--sombra)] sm:p-6 lg:sticky lg:top-28">
        <h2 className="text-lg font-black text-principal">Tu pedido</h2>

        <div className="space-y-4 border-t border-borde pt-4">
          <ul className="space-y-3 text-sm">
            {items.map((item) => (
              <li key={item.varianteId} className="flex justify-between gap-3">
                <span className="text-texto/70">
                  {item.nombre} ({item.color}
                  {item.talla ? ` · ${item.talla}` : ""}) x {item.cantidad}
                </span>
                <span className="shrink-0 font-semibold text-principal">
                  {formatearPrecio(
                    (aCentimos(item.precio) * item.cantidad) / 100
                  )}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-2 border-t border-borde pt-4">
          <label
            htmlFor="cupon-codigo"
            className="block text-sm font-bold text-principal"
          >
            Cupón de descuento
          </label>
          <div className="flex gap-2">
            <input
              id="cupon-codigo"
              type="text"
              value={cuponCodigo}
              onChange={(event) => {
                setCuponCodigo(event.target.value.toUpperCase());
                setCuponError("");
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  void validarCupon();
                }
              }}
              className="min-w-0 flex-1 rounded-full border border-borde bg-fondo/60 px-4 py-2.5 text-sm uppercase text-principal placeholder:text-texto/40 focus:border-acento focus:bg-superficie"
              placeholder="Ej. BIENVENIDO10"
            />
            <button
              type="button"
              onClick={() => void validarCupon()}
              disabled={cuponCargando}
              className="rounded-full border border-principal px-4 py-2.5 text-sm font-bold text-principal transition-colors hover:border-acento hover:text-acento disabled:opacity-60"
            >
              {cuponCargando ? "Validando..." : "Aplicar"}
            </button>
          </div>
          {cuponError && (
            <p role="alert" className="text-sm font-semibold text-red-600">
              {cuponError}
            </p>
          )}
          {cuponAplicado && (
            <div className="flex items-center justify-between gap-2 rounded-2xl border border-green-200 bg-green-50 px-3 py-2 text-sm font-semibold text-green-800">
              <span>
                {cuponAplicado.codigo}: -{cuponAplicado.descuento}%
              </span>
              <button
                type="button"
                onClick={quitarCupon}
                className="text-xs font-bold text-red-600 underline"
              >
                Quitar
              </button>
            </div>
          )}
        </div>

        <dl className="space-y-2 border-t border-borde pt-4 text-sm">
          <div className="flex justify-between text-texto/70">
            <dt>Subtotal</dt>
            <dd className="font-semibold text-principal">
              {formatearPrecio(resumen.subtotal)}
            </dd>
          </div>
          <div className="flex justify-between text-texto/70">
            <dt>Descuento</dt>
            <dd className="font-semibold text-principal">
              {cuponAplicado ? `- ${formatearPrecio(resumen.descuento)}` : formatearPrecio(0)}
            </dd>
          </div>
          <div className="flex justify-between border-t border-borde pt-2 text-base font-black text-principal">
            <dt>Total</dt>
            <dd>{formatearPrecio(resumen.total)}</dd>
          </div>
        </dl>

        <p className="rounded-2xl border border-acento/25 bg-acento/10 px-4 py-3 text-xs leading-5 text-texto/70">
          El monto final lo calcula el servidor al confirmar el pedido. Si el
          stock cambió, te mostraremos un aviso antes de continuar.
        </p>

        {errorGeneral && (
          <p
            role="alert"
            className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700"
          >
            {errorGeneral}
          </p>
        )}

        <button
          type="submit"
          disabled={enviando}
          className="inline-flex w-full items-center justify-center rounded-full bg-principal px-6 py-3.5 text-sm font-bold text-white transition-colors hover:bg-principal/90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {enviando ? "Confirmando pedido..." : "Confirmar pedido"}
        </button>
      </aside>
    </form>
  );
}
