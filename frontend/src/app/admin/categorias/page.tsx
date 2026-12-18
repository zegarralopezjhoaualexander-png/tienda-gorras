import type { Metadata } from "next";
import GestionCategorias from "@/components/admin/GestionCategorias";
import type { Categoria } from "@/lib/api";
import { crearMetadata } from "@/lib/seo";
import { fetchBackendConSesion, leerMensajeError } from "@/lib/servidor";

export const dynamic = "force-dynamic";

export const metadata: Metadata = crearMetadata({
  titulo: "Admin · Categorías",
  descripcion: "Gestión de categorías de productos.",
  ruta: "/admin/categorias",
  indexar: false,
});

export default async function AdminCategoriasPage() {
  let categorias: Categoria[] = [];
  let error = "";

  const response = await fetchBackendConSesion("/api/categorias");

  if (!response.ok) {
    error = await leerMensajeError(
      response,
      "No pudimos cargar las categorías."
    );
  } else {
    const data = (await response.json()) as { data: Categoria[] };
    categorias = data.data;
  }

  return (
    <GestionCategorias
      categoriasIniciales={categorias}
      errorInicial={error}
    />
  );
}
