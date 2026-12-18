"use client";

import Link from "next/link";
import ProductImage from "@/components/ProductImage";
import { useCarrito } from "@/components/CartProvider";
import { formatearPrecio } from "@/lib/api";

export default function CarritoContenido() {
  const {
    items,
    cargado,
    subtotalReferencia,
    actualizarCantidad,
    quitar,
  } = useCarrito();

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
          Tu carrito está vacío
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-texto/65">
          Explora nuestro catálogo y agrega tus gorras favoritas para
          continuar con la compra.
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
    <div className="grid gap-8 lg:grid-cols-[1.5fr_0.8fr] lg:items-start">
      <ul className="space-y-4">
        {items.map((item) => (
          <li
            key={item.varianteId}
            className="flex flex-col gap-4 rounded-3xl border border-borde bg-superficie p-4 shadow-sm sm:flex-row sm:items-center"
          >
            <Link
              href={`/productos/${item.productoId}`}
              className="relative block h-24 w-24 shrink-0 overflow-hidden rounded-2xl border border-borde bg-fondo"
              aria-label={`Ver ${item.nombre}`}
            >
              <ProductImage
                src={item.imagen}
                alt={item.nombre}
                sizes="96px"
                className="object-cover"
              />
            </Link>

            <div className="flex-1 space-y-1">
              <Link
                href={`/productos/${item.productoId}`}
                className="text-base font-bold text-principal transition-colors hover:text-acento"
              >
                {item.nombre}
              </Link>
              <p className="text-sm text-texto/60">
                {item.color}
                {item.talla ? ` · Talla ${item.talla}` : ""}
              </p>
              <p className="text-sm font-semibold text-principal">
                {formatearPrecio(item.precio)}{" "}
                <span className="text-xs font-normal text-texto/55">
                  (referencia)
                </span>
              </p>
            </div>

            <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
              <div className="flex items-center gap-2">
                <label htmlFor={`cantidad-${item.varianteId}`} className="sr-only">
                  Cantidad para {item.nombre}
                </label>
                <input
                  id={`cantidad-${item.varianteId}`}
                  type="number"
                  min={1}
                  max={item.stock}
                  value={item.cantidad}
                  onChange={(event) => {
                    const valor = Number.parseInt(event.target.value, 10);
                    if (Number.isInteger(valor)) {
                      actualizarCantidad(item.varianteId, valor);
                    }
                  }}
                  className="w-20 rounded-full border border-borde bg-fondo/60 px-3 py-2 text-center text-sm font-semibold text-principal focus:border-acento focus:bg-superficie"
                />
                <span className="text-xs text-texto/55">
                  de {item.stock}
                </span>
              </div>
              <button
                type="button"
                onClick={() => quitar(item.varianteId)}
                className="text-xs font-bold text-red-600 transition-colors hover:text-red-700"
              >
                Quitar
              </button>
            </div>
          </li>
        ))}
      </ul>

      <aside className="rounded-3xl border border-borde bg-superficie p-6 shadow-[var(--sombra)] lg:sticky lg:top-28">
        <h2 className="text-lg font-black text-principal">Resumen</h2>
        <div className="mt-4 space-y-3 border-t border-borde pt-4 text-sm">
          <div className="flex items-center justify-between text-texto/70">
            <span>Subtotal (referencia)</span>
            <span className="font-bold text-principal">
              {formatearPrecio(subtotalReferencia)}
            </span>
          </div>
        </div>
        <p className="mt-4 rounded-2xl border border-acento/25 bg-acento/10 px-4 py-3 text-xs leading-5 text-texto/70">
          Los precios son solo una referencia. El servidor calcula el total
          final, el descuento del cupón y valida el stock al confirmar tu
          pedido.
        </p>
        <Link
          href="/checkout"
          className="mt-5 inline-flex w-full items-center justify-center rounded-full bg-principal px-6 py-3.5 text-sm font-bold text-white transition-colors hover:bg-principal/90"
        >
          Continuar con la compra
        </Link>
        <Link
          href="/productos"
          className="mt-3 inline-flex w-full items-center justify-center rounded-full border border-borde px-6 py-3 text-sm font-semibold text-principal transition-colors hover:border-acento hover:text-acento"
        >
          Seguir comprando
        </Link>
      </aside>
    </div>
  );
}
