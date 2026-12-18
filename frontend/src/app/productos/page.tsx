import type { Metadata } from "next";
import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import {
  listarProductos,
  type Categoria,
  type ProductosResponse,
} from "@/lib/api";
import { crearMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = crearMetadata({
  titulo: "Productos",
  descripcion:
    "Explora el catálogo completo de gorras y accesorios. Filtra por categoría o busca por nombre.",
  ruta: "/productos",
});

type SearchParams = Promise<
  Record<string, string | string[] | undefined>
>;

type Props = {
  searchParams: SearchParams;
};

const LIMITE = 12;

function primerValor(valor: string | string[] | undefined): string | undefined {
  return Array.isArray(valor) ? valor[0] : valor;
}

export default async function ProductosPage({ searchParams }: Props) {
  const params = await searchParams;
  const pageParam = Number.parseInt(primerValor(params.page) ?? "1", 10);
  const page = Number.isInteger(pageParam) && pageParam > 0 ? pageParam : 1;
  const categoriaParam = Number(primerValor(params.categoriaId) ?? "");
  const categoriaId =
    Number.isInteger(categoriaParam) && categoriaParam > 0
      ? categoriaParam
      : undefined;
  const nombre = primerValor(params.nombre)?.trim() || undefined;

  const [resultado, catalogo]: [ProductosResponse, ProductosResponse] =
    await Promise.all([
      listarProductos({ page, limit: LIMITE, categoriaId, nombre }),
      listarProductos({ page: 1, limit: 50 }),
    ]);

  const mapaCategorias = new Map<number, string>();
  for (const producto of catalogo.data) {
    if (producto.categoria) {
      mapaCategorias.set(producto.categoria.id, producto.categoria.nombre);
    }
  }
  const categorias: Categoria[] = [...mapaCategorias.entries()].map(
    ([id, nombreCategoria]) => ({ id, nombre: nombreCategoria })
  );

  const totalPaginas = Math.max(
    1,
    Math.ceil(resultado.meta.total / resultado.meta.limit)
  );

  const construirHref = (nuevaPagina: number) => {
    const query = new URLSearchParams();
    if (nombre) query.set("nombre", nombre);
    if (categoriaId) query.set("categoriaId", String(categoriaId));
    if (nuevaPagina > 1) query.set("page", String(nuevaPagina));
    const qs = query.toString();
    return qs ? `/productos?${qs}` : "/productos";
  };

  const hayFiltros = Boolean(nombre || categoriaId);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <header className="mb-8 max-w-2xl space-y-3">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-acento">
          Catálogo
        </p>
        <h1 className="text-3xl font-black tracking-tight text-principal sm:text-4xl">
          Nuestra colección
        </h1>
        <p className="text-sm leading-7 text-texto/65 sm:text-base">
          Encuentra tu próxima gorra favorita. Usa el buscador o filtra por
          categoría para descubrir lo que tenemos para ti.
        </p>
      </header>

      <section
        aria-label="Filtros de productos"
        className="mb-8 rounded-3xl border border-borde bg-superficie p-4 shadow-sm sm:p-5"
      >
        <form
          action="/productos"
          method="get"
          className="grid gap-4 md:grid-cols-[1.4fr_1fr_auto] md:items-end"
        >
          <div className="space-y-1.5">
            <label
              htmlFor="buscar-nombre"
              className="block text-xs font-bold uppercase tracking-[0.14em] text-texto/60"
            >
              Buscar por nombre
            </label>
            <input
              id="buscar-nombre"
              name="nombre"
              type="search"
              defaultValue={nombre ?? ""}
              placeholder="Ej. Snapback, Trucker, Dad Hat"
              className="w-full rounded-full border border-borde bg-fondo/60 px-5 py-3 text-sm text-principal placeholder:text-texto/40 focus:border-acento focus:bg-superficie"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="filtrar-categoria"
              className="block text-xs font-bold uppercase tracking-[0.14em] text-texto/60"
            >
              Categoría
            </label>
            <select
              id="filtrar-categoria"
              name="categoriaId"
              defaultValue={categoriaId ? String(categoriaId) : ""}
              className="w-full rounded-full border border-borde bg-fondo/60 px-5 py-3 text-sm text-principal focus:border-acento focus:bg-superficie"
            >
              <option value="">Todas las categorías</option>
              {categorias.map((categoria) => (
                <option key={categoria.id} value={categoria.id}>
                  {categoria.nombre}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="submit"
              className="inline-flex flex-1 items-center justify-center rounded-full bg-principal px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-principal/90 md:flex-none"
            >
              Filtrar
            </button>
            {hayFiltros && (
              <Link
                href="/productos"
                className="inline-flex items-center justify-center rounded-full border border-borde px-4 py-3 text-sm font-semibold text-texto/70 transition-colors hover:border-acento hover:text-acento"
              >
                Limpiar
              </Link>
            )}
          </div>
        </form>
      </section>

      <div className="mb-5 flex flex-wrap items-center justify-between gap-2 text-sm text-texto/65">
        <p>
          {resultado.meta.total}{" "}
          {resultado.meta.total === 1
            ? "producto encontrado"
            : "productos encontrados"}
        </p>
        <p>
          Página {page} de {totalPaginas}
        </p>
      </div>

      {resultado.data.length === 0 ? (
        <div className="rounded-3xl border border-borde bg-superficie p-10 text-center">
          <h2 className="text-xl font-bold text-principal">
            No encontramos productos
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-texto/65">
            Prueba con otro nombre o selecciona una categoría diferente.
          </p>
          {hayFiltros && (
            <Link
              href="/productos"
              className="mt-6 inline-flex rounded-full bg-principal px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-principal/90"
            >
              Ver todos los productos
            </Link>
          )}
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {resultado.data.map((producto) => (
            <ProductCard key={producto.id} producto={producto} />
          ))}
        </div>
      )}

      {totalPaginas > 1 && (
        <nav
          aria-label="Paginación de productos"
          className="mt-10 flex items-center justify-center gap-3"
        >
          {page > 1 ? (
            <Link
              href={construirHref(page - 1)}
              className="rounded-full border border-borde bg-superficie px-5 py-2.5 text-sm font-semibold text-principal transition-colors hover:border-acento hover:text-acento"
            >
              ← Anterior
            </Link>
          ) : (
            <span
              aria-disabled="true"
              className="cursor-not-allowed rounded-full border border-borde/60 px-5 py-2.5 text-sm font-semibold text-texto/30"
            >
              ← Anterior
            </span>
          )}

          <span className="text-sm font-semibold text-texto/70">
            {page} / {totalPaginas}
          </span>

          {page < totalPaginas ? (
            <Link
              href={construirHref(page + 1)}
              className="rounded-full border border-borde bg-superficie px-5 py-2.5 text-sm font-semibold text-principal transition-colors hover:border-acento hover:text-acento"
            >
              Siguiente →
            </Link>
          ) : (
            <span
              aria-disabled="true"
              className="cursor-not-allowed rounded-full border border-borde/60 px-5 py-2.5 text-sm font-semibold text-texto/30"
            >
              Siguiente →
            </span>
          )}
        </nav>
      )}
    </div>
  );
}
