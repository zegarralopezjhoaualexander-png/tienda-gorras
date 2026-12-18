import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ProductImage from "@/components/ProductImage";
import AgregarCarrito from "@/components/AgregarCarrito";
import { marca } from "@/config/marca";
import {
  ApiError,
  formatearPrecio,
  obtenerProducto,
  type Producto,
} from "@/lib/api";
import { crearMetadata } from "@/lib/seo";
import { urlAbsoluta } from "@/lib/site";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;

  try {
    const producto = await obtenerProducto(id);
    const categoria = producto.categoria?.nombre ?? "Gorras y accesorios";
    return crearMetadata({
      titulo: producto.nombre,
      descripcion:
        producto.descripcion ??
        `Descubre ${producto.nombre} en ${marca.nombre}. Calidad, estilo y disponibilidad inmediata.`,
      ruta: `/productos/${producto.id}`,
      imagenes: producto.imagen
        ? [{ url: producto.imagen, alt: `${producto.nombre} - ${categoria}` }]
        : undefined,
    });
  } catch {
    return crearMetadata({
      titulo: "Producto",
      descripcion: `Detalle del producto en ${marca.nombre}.`,
      ruta: "/productos",
      indexar: false,
    });
  }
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
  const stockTotal = producto.variantes.reduce(
    (total, variante) => total + variante.stock,
    0
  );
  const precioNumerico = Number(producto.precio);
  const descripcionProducto =
    producto.descripcion ??
    "Un producto pensado para acompañarte todos los días con comodidad y estilo.";
  const imagenProducto = producto.imagen
    ? /^https?:\/\//i.test(producto.imagen)
      ? producto.imagen
      : urlAbsoluta(producto.imagen)
    : undefined;

  const datosEstructurados = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: producto.nombre,
    description: descripcionProducto,
    sku: `PROD-${producto.id}`,
    category: producto.categoria?.nombre ?? "Gorras y accesorios",
    ...(imagenProducto ? { image: [imagenProducto] } : {}),
    brand: { "@type": "Brand", name: marca.nombre },
    offers: {
      "@type": "Offer",
      url: urlAbsoluta(`/productos/${producto.id}`),
      priceCurrency: "PEN",
      price: Number.isFinite(precioNumerico)
        ? precioNumerico.toFixed(2)
        : "0.00",
      availability:
        stockTotal > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
      seller: { "@type": "Organization", name: marca.nombre },
    },
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(datosEstructurados).replace(/</g, "\\u003c"),
        }}
      />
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

          <AgregarCarrito producto={producto} />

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
