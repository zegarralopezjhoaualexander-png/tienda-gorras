"use client";

import { useState } from "react";
import Link from "next/link";
import type { Producto } from "@/lib/api";
import { useCarrito } from "@/components/CartProvider";

function colorDeVariante(color: string): string {
  const nombre = color.toLowerCase();
  if (nombre.includes("negro")) return "#111827";
  if (nombre.includes("blanco")) return "#f8fafc";
  if (nombre.includes("rojo")) return "#dc2626";
  if (nombre.includes("azul")) return "#2563eb";
  if (nombre.includes("beige")) return "#d6c7a1";
  if (nombre.includes("verde")) return "#16a34a";
  if (nombre.includes("gris")) return "#6b7280";
  return "#94a3b8";
}

export default function AgregarCarrito({ producto }: { producto: Producto }) {
  const { agregar } = useCarrito();
  const primeraDisponible =
    producto.variantes.find((variante) => variante.stock > 0)?.id ?? null;
  const [varianteId, setVarianteId] = useState<number | null>(
    primeraDisponible
  );
  const [cantidad, setCantidad] = useState(1);
  const [agregado, setAgregado] = useState(false);

  const varianteSeleccionada =
    producto.variantes.find((variante) => variante.id === varianteId) ?? null;
  const maximo = varianteSeleccionada?.stock ?? 0;

  const seleccionarVariante = (id: number) => {
    setVarianteId(id);
    setCantidad(1);
    setAgregado(false);
  };

  const agregarAlCarrito = () => {
    if (!varianteSeleccionada || varianteSeleccionada.stock <= 0) {
      return;
    }

    const cantidadSegura = Math.min(Math.max(1, cantidad), maximo);

    agregar(
      {
        varianteId: varianteSeleccionada.id,
        productoId: producto.id,
        nombre: producto.nombre,
        imagen: producto.imagen,
        color: varianteSeleccionada.color,
        talla: varianteSeleccionada.talla,
        precio: String(producto.precio),
        stock: varianteSeleccionada.stock,
      },
      cantidadSegura
    );

    setAgregado(true);
  };

  if (producto.variantes.length === 0) {
    return (
      <p className="rounded-2xl border border-borde bg-fondo/70 px-4 py-3 text-sm text-texto/65">
        Este producto aún no tiene variantes disponibles para compra.
      </p>
    );
  }

  return (
    <div className="space-y-5 border-t border-borde pt-6">
      <fieldset className="space-y-3">
        <legend className="text-sm font-bold uppercase tracking-[0.16em] text-principal">
          Elige tu variante
        </legend>
        <div className="grid gap-2.5 sm:grid-cols-2">
          {producto.variantes.map((variante) => {
            const agotado = variante.stock <= 0;
            const activa = variante.id === varianteId;

            return (
              <label
                key={variante.id}
                className={`flex items-center justify-between gap-3 rounded-2xl border p-3.5 transition-colors ${
                  agotado
                    ? "cursor-not-allowed border-borde bg-fondo/70 opacity-65"
                    : activa
                      ? "cursor-pointer border-acento bg-acento/5"
                      : "cursor-pointer border-borde bg-superficie hover:border-acento"
                }`}
              >
                <span className="flex items-center gap-3">
                  <input
                    type="radio"
                    name={`variante-${producto.id}`}
                    value={variante.id}
                    checked={activa}
                    disabled={agotado}
                    onChange={() => seleccionarVariante(variante.id)}
                    className="h-4 w-4 accent-[var(--acento)]"
                  />
                  <span className="flex items-center gap-2">
                    <span
                      aria-hidden="true"
                      className="h-3.5 w-3.5 rounded-full border border-black/10"
                      style={{
                        backgroundColor: colorDeVariante(variante.color),
                      }}
                    />
                    <span className="text-sm font-bold text-principal">
                      {variante.color}
                      {variante.talla ? ` · ${variante.talla}` : ""}
                    </span>
                  </span>
                </span>
                <span
                  className={`shrink-0 text-xs font-semibold ${
                    agotado ? "text-red-600" : "text-texto/60"
                  }`}
                >
                  {agotado ? "Agotado" : `${variante.stock} disp.`}
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="space-y-1.5">
          <label
            htmlFor="cantidad-producto"
            className="block text-xs font-bold uppercase tracking-[0.14em] text-texto/60"
          >
            Cantidad
          </label>
          <input
            id="cantidad-producto"
            type="number"
            min={1}
            max={Math.max(1, maximo)}
            value={cantidad}
            disabled={!varianteSeleccionada || maximo <= 0}
            onChange={(event) => {
              const valor = Number.parseInt(event.target.value, 10);
              setCantidad(
                Number.isInteger(valor)
                  ? Math.min(Math.max(1, valor), Math.max(1, maximo))
                  : 1
              );
              setAgregado(false);
            }}
            className="w-28 rounded-full border border-borde bg-fondo/60 px-4 py-3 text-sm text-principal focus:border-acento focus:bg-superficie disabled:opacity-50"
          />
        </div>

        <button
          type="button"
          onClick={agregarAlCarrito}
          disabled={!varianteSeleccionada || maximo <= 0}
          className="inline-flex flex-1 items-center justify-center rounded-full bg-principal px-6 py-3.5 text-sm font-bold text-white transition-colors hover:bg-principal/90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Agregar al carrito
        </button>
      </div>

      {varianteSeleccionada && maximo > 0 && (
        <p className="text-xs text-texto/55">
          Máximo {maximo} unidades disponibles de esta variante.
        </p>
      )}

      {agregado && (
        <div
          role="status"
          className="flex flex-col gap-2 rounded-2xl border border-green-200 bg-green-50 px-4 py-3 text-sm font-semibold text-green-800 sm:flex-row sm:items-center sm:justify-between"
        >
          <span>Producto agregado al carrito.</span>
          <Link
            href="/carrito"
            className="font-bold text-principal underline transition-colors hover:text-acento"
          >
            Ver carrito
          </Link>
        </div>
      )}
    </div>
  );
}
