import { marca } from "@/config/marca";

export type Variante = {
  id: number;
  color: string;
  talla: string | null;
  stock: number;
  productoId: number;
};

export type Categoria = {
  id: number;
  nombre: string;
};

export type Producto = {
  id: number;
  nombre: string;
  descripcion: string | null;
  precio: string | number;
  imagen: string | null;
  activo: boolean;
  categoriaId: number | null;
  categoria: Categoria | null;
  variantes: Variante[];
};

export type Meta = {
  page: number;
  limit: number;
  total: number;
};

export type ProductosResponse = {
  data: Producto[];
  meta: Meta;
};

export type ListarProductosParams = {
  page?: number;
  limit?: number;
  categoriaId?: number;
  nombre?: string;
};

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

const API_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "http://localhost:3000";

async function obtenerJson<T>(path: string): Promise<T> {
  let response: Response;

  try {
    response = await fetch(`${API_URL}${path}`, { cache: "no-store" });
  } catch {
    throw new ApiError(
      "No pudimos conectar con la tienda. Intenta nuevamente en unos minutos.",
      503
    );
  }

  if (!response.ok) {
    let mensaje = `La tienda respondió con un error (${response.status}).`;

    try {
      const cuerpo = (await response.json()) as { error?: string };
      if (cuerpo?.error) {
        mensaje = cuerpo.error;
      }
    } catch {
      // La respuesta no era JSON; conservamos el mensaje genérico.
    }

    throw new ApiError(mensaje, response.status);
  }

  return (await response.json()) as T;
}

export async function listarProductos({
  page = 1,
  limit = 12,
  categoriaId,
  nombre,
}: ListarProductosParams = {}): Promise<ProductosResponse> {
  const params = new URLSearchParams();
  params.set("page", String(page));
  params.set("limit", String(limit));

  if (categoriaId !== undefined) {
    params.set("categoriaId", String(categoriaId));
  }

  if (nombre?.trim()) {
    params.set("nombre", nombre.trim());
  }

  return obtenerJson<ProductosResponse>(`/api/productos?${params.toString()}`);
}

export async function obtenerProducto(id: number | string): Promise<Producto> {
  const respuesta = await obtenerJson<{ producto: Producto }>(
    `/api/productos/${encodeURIComponent(String(id))}`
  );

  return respuesta.producto;
}

export function formatearPrecio(precio: string | number): string {
  const valor = typeof precio === "string" ? Number(precio) : precio;
  const seguro = Number.isFinite(valor) ? valor : 0;

  return `${marca.moneda} ${seguro.toFixed(2)}`;
}
