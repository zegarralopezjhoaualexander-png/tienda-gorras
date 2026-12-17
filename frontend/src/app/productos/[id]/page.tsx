import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ProductImage from "@/components/ProductImage";
import { marca } from "@/config/marca";
import {
  ApiError,
  formatearPrecio,
  obtenerProducto,
  type Producto,
} from "@/lib/api";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;

  try {
    const producto = await obtenerProducto(id);
    return {
      title: producto.nombre,
      description:
        producto.descripcion ??
        `Descubre ${producto.nombre} en ${marca.nombre}. Calidad, estilo y disponibilidad inmediata.`,
    };
  } catch {
    return {
      title: "Producto",
      description: `Detalle del producto en ${marca.nombre}.`,
    };
  }
}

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

export default async function ProductoDetallePage({ params }: Props) {
  const { id } = await params;

  let producto: Producto;

  try {
    producto = await obtenerProducto(id);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      notFound();
    }
    throw error;
  }

  const categoria = producto.categoria?.nombre ?? "Sin categoría";
  const primeraDisponible = producto.variantes.findIndex(
    (variante) => variante.stock > 0
  );
  const stockTotal = producto.variantes.reduce(
    (total, variante) => total + variante.stock,
    0
  );

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <nav aria-label="Miga de pan" className="mb-8 text-sm text-texto/60">
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link href="/" className="transition-colors hover:text-acento">
              Inicio
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link
              href="/productos"
              className="transition-colors hover:text-acento"
            >
              Productos
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li className="font-semibold text-principal">{producto.nombre}</li>
        </ol>
      </nav>

      <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
        <div className="overflow-hidden rounded-[2rem] border border-borde bg-superficie shadow-[var(--sombra)]">
          <div className="relative aspect-square w-full bg-fondo">
            <ProductImage
              src={producto.imagen}
              alt={`${producto.nombre} - ${categoria}`}
              sizes="(max-width: 1024px) 100vw, 55vw"
              priority
            />
          </div>
        </div>

        <div className="space-y-7 lg:sticky lg:top-28">
          <div className="space-y-3">
            <span className="inline-flex rounded-full bg-acento/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.18em] text-acento">
              {categoria}
            </span>
            <h1 className="text-3xl font-black leading-tight tracking-tight text-principal sm:text-4xl">
              {producto.nombre}
            </h1>
            <p className="text-3xl font-black tracking-tight text-principal">
              {formatearPrecio(producto.precio)}
            </p>
            <p className="text-sm font-semibold text-texto/60">
              {stockTotal > 0
                ? `${stockTotal} unidades disponibles`
                : "Temporalmente agotado"}
            </p>
          </div>

          <div className="space-y-2 border-t border-borde pt-6">
            <h2 className="text-sm font-bold uppercase tracking-[0.16em] text-principal">
              Descripción
            </h2>
            <p className="text-sm leading-7 text-texto/70 sm:text-base">
              {producto.descripcion ??
                "Un producto pensado para acompañarte todos los días con comodidad y estilo."}
            </p>
          </div>

          <div className="border-t border-borde pt-6">
            <fieldset className="space-y-3">
              <legend className="text-sm font-bold uppercase tracking-[0.16em] text-principal">
                Variantes
              </legend>

              {producto.variantes.length === 0 ? (
                <p className="text-sm text-texto/65">
                  Este producto aún no tiene variantes registradas.
                </p>
              ) : (
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {producto.variantes.map((variante, index) => {
                    const agotado = variante.stock <= 0;
                    return (
                      <label
                        key={variante.id}
                        className={`flex items-center justify-between gap-3 rounded-2xl border p-3.5 transition-colors ${
                          agotado
                            ? "cursor-not-allowed border-borde bg-fondo/70 opacity-65"
                            : "cursor-pointer border-borde bg-superficie hover:border-acento"
                        }`}
                      >
                        <span className="flex items-center gap-3">
                          <input
                            type="radio"
                            name={`variante-${producto.id}`}
                            value={variante.id}
                            disabled={agotado}
                            defaultChecked={
                              !agotado && index === primeraDisponible
                            }
                            className="h-4 w-4 accent-[var(--acento)]"
                          />
                          <span className="flex items-center gap-2">
                            <span
                              aria-hidden="true"
                              className="h-3.5 w-3.5 rounded-full border border-black/10"
                              style={{
                                backgroundColor: colorDeVariante(
                                  variante.color
                                ),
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
              )}
            </fieldset>
          </div>

          <p className="rounded-2xl border border-acento/25 bg-acento/10 px-4 py-3 text-sm leading-6 text-texto/75">
            Compra en línea próximamente. Por ahora puedes revisar el catálogo
            y consultar disponibilidad por nuestros canales de contacto.
          </p>

          <Link
            href="/productos"
            className="inline-flex items-center gap-2 text-sm font-bold text-principal transition-colors hover:text-acento"
          >
            ← Volver a productos
          </Link>
        </div>
      </div>
    </div>
  );
}
