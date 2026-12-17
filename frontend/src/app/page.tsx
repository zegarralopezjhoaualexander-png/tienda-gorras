import type { Metadata } from "next";
import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import { marca } from "@/config/marca";
import { listarProductos, type Producto } from "@/lib/api";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Inicio",
  description:
    "Explora gorras y accesorios con diseño moderno. Envíos seguros, pagos protegidos y cambios sin complicaciones.",
};

function IconoEnvio() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="h-6 w-6"
    >
      <path d="M3 6h11v10H3z" />
      <path d="M14 9h4l3 3v4h-7z" />
      <circle cx="7" cy="18" r="1.6" />
      <circle cx="17" cy="18" r="1.6" />
    </svg>
  );
}

function IconoPago() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="h-6 w-6"
    >
      <path d="M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6l-7-3Z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

function IconoCambios() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="h-6 w-6"
    >
      <path d="M20 11a8 8 0 0 0-14.9-3" />
      <path d="M4 4v4h4" />
      <path d="M4 13a8 8 0 0 0 14.9 3" />
      <path d="M20 20v-4h-4" />
    </svg>
  );
}

const beneficios = [
  {
    titulo: "Envíos a todo el país",
    descripcion: "Recibe tu pedido en 24 a 72 horas según tu ciudad.",
    icono: <IconoEnvio />,
  },
  {
    titulo: "Pagos seguros",
    descripcion: "Compra con tranquilidad y protección en cada transacción.",
    icono: <IconoPago />,
  },
  {
    titulo: "Cambios sin complicaciones",
    descripcion: "Tienes 7 días para solicitar un cambio de talla o modelo.",
    icono: <IconoCambios />,
  },
];

export default async function HomePage() {
  let productos: Producto[] = [];
  let errorCarga = false;

  try {
    const respuesta = await listarProductos({ page: 1, limit: 8 });
    productos = respuesta.data;
  } catch {
    errorCarga = true;
  }

  return (
    <>
      <section className="relative overflow-hidden border-b border-borde bg-superficie">
        <div
          aria-hidden="true"
          className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-acento/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-32 left-1/4 h-72 w-72 rounded-full bg-principal/10 blur-3xl"
        />
        <div className="relative mx-auto grid w-full max-w-6xl gap-12 px-4 py-16 sm:px-6 md:grid-cols-[1.1fr_0.9fr] md:items-center md:py-24 lg:px-8">
          <div className="animar-aparicion space-y-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-acento/30 bg-acento/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-acento">
              Nueva colección
            </span>
            <div className="space-y-4">
              <h1 className="max-w-2xl text-4xl font-black leading-[1.05] tracking-tight text-principal sm:text-5xl lg:text-6xl">
                {marca.eslogan}
              </h1>
              <p className="max-w-xl text-base leading-7 text-texto/70 sm:text-lg">
                Gorras y accesorios con acabados de calidad, diseño
                contemporáneo y precios pensados para tu día a día.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link
                href="/productos"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-principal px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-principal/20 transition-transform hover:-translate-y-0.5 hover:bg-principal/95"
              >
                Ver colección
                <span aria-hidden="true">→</span>
              </Link>
              <Link
                href="/productos?categoriaId=1"
                className="inline-flex items-center justify-center rounded-full border border-borde bg-superficie px-7 py-3.5 text-sm font-bold text-principal transition-colors hover:border-acento hover:text-acento"
              >
                Gorras destacadas
              </Link>
            </div>
            <dl className="grid max-w-lg grid-cols-3 gap-4 border-t border-borde pt-6">
              <div>
                <dt className="text-xs font-semibold uppercase tracking-[0.16em] text-texto/50">
                  Calidad
                </dt>
                <dd className="mt-1 text-sm font-bold text-principal">
                  Materiales premium
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-[0.16em] text-texto/50">
                  Envíos
                </dt>
                <dd className="mt-1 text-sm font-bold text-principal">
                  Rápidos y seguros
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-[0.16em] text-texto/50">
                  Atención
                </dt>
                <dd className="mt-1 text-sm font-bold text-principal">
                  Personalizada
                </dd>
              </div>
            </dl>
          </div>

          <div className="animar-aparicion relative mx-auto w-full max-w-md">
            <div className="absolute inset-6 -rotate-6 rounded-[2.5rem] bg-acento/20" />
            <div className="relative overflow-hidden rounded-[2.5rem] border border-white/40 bg-[linear-gradient(145deg,var(--principal)_0%,#243b6b_55%,var(--acento)_130%)] p-8 text-white shadow-[var(--sombra)]">
              <div
                aria-hidden="true"
                className="absolute inset-0 opacity-20 [background-image:radial-gradient(circle_at_1px_1px,white_1px,transparent_0)] [background-size:22px_22px]"
              />
              <div className="relative space-y-10">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-[0.28em] text-white/70">
                    {marca.nombre}
                  </span>
                  <span className="rounded-full border border-white/30 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/80">
                    Edición 2026
                  </span>
                </div>
                <div className="space-y-3">
                  <p className="text-6xl font-black leading-none tracking-tighter">
                    TM
                  </p>
                  <p className="max-w-xs text-sm leading-6 text-white/75">
                    Diseño limpio, actitud propia. Encuentra el modelo que
                    mejor representa tu estilo.
                  </p>
                </div>
                <div className="flex items-center justify-between border-t border-white/20 pt-5 text-xs font-semibold uppercase tracking-[0.16em] text-white/70">
                  <span>Hecho para ti</span>
                  <span>{marca.moneda} 45.90</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-4 sm:grid-cols-3">
          {beneficios.map((beneficio) => (
            <article
              key={beneficio.titulo}
              className="flex gap-4 rounded-3xl border border-borde bg-superficie p-5 shadow-sm"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-acento/10 text-acento">
                {beneficio.icono}
              </span>
              <div>
                <h2 className="text-sm font-bold text-principal">
                  {beneficio.titulo}
                </h2>
                <p className="mt-1 text-sm leading-6 text-texto/65">
                  {beneficio.descripcion}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-acento">
              Favoritos de la temporada
            </p>
            <h2 className="mt-2 text-3xl font-black tracking-tight text-principal">
              Productos destacados
            </h2>
          </div>
          <Link
            href="/productos"
            className="text-sm font-bold text-principal transition-colors hover:text-acento"
          >
            Ver toda la colección →
          </Link>
        </div>

        {errorCarga ? (
          <div className="rounded-3xl border border-borde bg-superficie p-8 text-center">
            <p className="font-semibold text-principal">
              No pudimos cargar los productos en este momento.
            </p>
            <p className="mt-2 text-sm text-texto/65">
              Revisa que la tienda esté disponible e intenta nuevamente.
            </p>
          </div>
        ) : productos.length === 0 ? (
          <div className="rounded-3xl border border-borde bg-superficie p-8 text-center">
            <p className="font-semibold text-principal">
              Todavía no hay productos publicados.
            </p>
            <p className="mt-2 text-sm text-texto/65">
              Vuelve pronto para descubrir la nueva colección.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {productos.map((producto) => (
              <ProductCard key={producto.id} producto={producto} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
