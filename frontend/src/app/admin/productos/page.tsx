import type { Metadata } from "next";
import GestionProductos from "@/components/admin/GestionProductos";
import type { Categoria, Producto, ProductosResponse } from "@/lib/api";
import { crearMetadata } from "@/lib/seo";
import {
  fetchBackendConSesion,
  leerMensajeError,
} from "@/lib/servidor";

export const dynamic = "force-dynamic";

export const metadata: Metadata = crearMetadata({
  titulo: "Admin · Productos",
  descripcion: "Administración de productos, variantes e imágenes.",
  ruta: "/admin/productos",
  indexar: false,
});

export default async function AdminProductosPage() {
  let productos: Producto[] = [];
  let categorias: Categoria[] = [];
  let error = "";

  const [productosResponse, categoriasResponse] = await Promise.all([
    fetchBackendConSesion(
      "/api/productos?page=1&limit=50&incluirInactivos=true"
    ),
    fetchBackendConSesion("/api/categorias"),
  ]);

  if (!productosResponse.ok) {
    error = await leerMensajeError(
      productosResponse,
      "No pudimos cargar los productos."
    );
  } else {
    const data = (await productosResponse.json()) as ProductosResponse;
    productos = data.data;
  }

  if (categoriasResponse.ok) {
    const data = (await categoriasResponse.json()) as {
      data: Categoria[];
    };
    categorias = data.data;
  }

  return (
    <GestionProductos
      productosIniciales={productos}
      categorias={categorias}
      errorInicial={error}
    />
  );
}
