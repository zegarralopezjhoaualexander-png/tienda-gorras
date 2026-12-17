import Link from "next/link";
import ProductImage from "@/components/ProductImage";
import { formatearPrecio, type Producto } from "@/lib/api";

export default function ProductCard({ producto }: { producto: Producto }) {
  const categoria = producto.categoria?.nombre ?? "Sin categoría";

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-borde bg-superficie shadow-[var(--sombra)] transition duration-300 hover:-translate-y-1 hover:border-acento/40">
      <Link
        href={`/productos/${producto.id}`}
        className="relative block aspect-[4/3] overflow-hidden bg-fondo"
        aria-label={`Ver detalle de ${producto.nombre}`}
      >
        <ProductImage
          src={producto.imagen}
          alt={`${producto.nombre} - ${categoria}`}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="object-cover transition duration-500 group-hover:scale-105"
        />
      </Link>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-acento">
          {categoria}
        </span>
        <h3 className="text-lg font-bold leading-snug text-principal">
          <Link
            href={`/productos/${producto.id}`}
            className="transition-colors hover:text-acento"
          >
            {producto.nombre}
          </Link>
        </h3>

        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-2">
          <p className="text-xl font-extrabold tracking-tight text-principal">
            {formatearPrecio(producto.precio)}
          </p>
          <Link
            href={`/productos/${producto.id}`}
            className="inline-flex items-center gap-1.5 rounded-full bg-principal px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-principal/90"
          >
            Ver detalle
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </article>
  );
}
