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

export type Usuario = {
  id: number;
  nombre: string;
  email: string;
  rol: "cliente" | "admin";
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
  incluirInactivos?: boolean;
  orden?: "precio_asc" | "precio_desc" | "recientes";
};

export const ESTADOS_PEDIDO = [
  "pendiente",
  "pagado",
  "enviado",
  "entregado",
  "cancelado",
] as const;

export type EstadoPedido = (typeof ESTADOS_PEDIDO)[number];

export const ETIQUETAS_ESTADO: Record<EstadoPedido, string> = {
  pendiente: "Pendiente",
  pagado: "Pagado",
  enviado: "Enviado",
  entregado: "Entregado",
  cancelado: "Cancelado",
};

export const METODOS_PAGO = [
  "yape",
  "plin",
  "transferencia",
  "contra_entrega",
] as const;

export type MetodoPago = (typeof METODOS_PAGO)[number];

export const ETIQUETAS_PAGO: Record<MetodoPago, string> = {
  yape: "Yape",
  plin: "Plin",
  transferencia: "Transferencia bancaria",
  contra_entrega: "Contra entrega",
};

export type Cupon = {
  id: number;
  codigo: string;
  descuento: number;
  activo: boolean;
};

export type DetallePedido = {
  id: number;
  cantidad: number;
  precio: string | number;
  pedidoId: number;
  productoId: number;
  varianteId: number;
  producto: Producto;
  variante: Variante;
};

export type Pedido = {
  id: number;
  fecha: string;
  estado: EstadoPedido;
  metodoPago: MetodoPago;
  nombreContacto: string;
  telefono: string;
  direccion: string;
  ciudad: string;
  notas: string | null;
  subtotal: string | number;
  descuento: string | number;
  total: string | number;
  usuarioId: number;
  cuponId: number | null;
  usuario?: Usuario;
  cupon?: Cupon | null;
  detalles: DetallePedido[];
};

export type PedidosResponse = {
  data: Pedido[];
  meta: Meta;
};

export type ResumenAdmin = {
  pedidosPorEstado: Record<EstadoPedido, number>;
  totalPedidos: number;
  ventasTotales: string;
  productosActivos: number;
  stockBajo: Array<{
    id: number;
    color: string;
    talla: string | null;
    stock: number;
    producto: { id: number; nombre: string };
  }>;
};

export type FirmaCloudinary = {
  cloudName: string;
  apiKey: string;
  timestamp: number;
  signature: string;
  folder: string;
};

export const TIPOS_RECLAMO = ["reclamo", "queja"] as const;

export type TipoReclamo = (typeof TIPOS_RECLAMO)[number];

export const ETIQUETAS_TIPO_RECLAMO: Record<TipoReclamo, string> = {
  reclamo: "Reclamo",
  queja: "Queja",
};

export const ESTADOS_RECLAMO = ["pendiente", "atendido"] as const;

export type EstadoReclamo = (typeof ESTADOS_RECLAMO)[number];

export const ETIQUETAS_ESTADO_RECLAMO: Record<EstadoReclamo, string> = {
  pendiente: "Pendiente",
  atendido: "Atendido",
};

export type Reclamo = {
  id: number;
  numeroHoja?: string;
  fecha: string;
  tipo: TipoReclamo;
  nombre: string;
  documento: string;
  telefono: string;
  email: string;
  direccion: string;
  bienContratado: string;
  monto: string | number | null;
  detalle: string;
  pedidoDeseado: string;
  estado: EstadoReclamo;
  respuesta: string | null;
  fechaRespuesta: string | null;
};

export type ReclamosResponse = {
  data: Reclamo[];
  meta: Meta;
};

export function formatearNumeroHojaReclamo(id: number): string {
  return `LR-${String(id).padStart(6, "0")}`;
}

export type ErrorCampo = {
  campo: string;
  mensaje: string;
};

export class ApiError extends Error {
  status: number;
  errores: ErrorCampo[];

  constructor(message: string, status: number, errores: ErrorCampo[] = []) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errores = errores;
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
  incluirInactivos,
  orden,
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

  if (incluirInactivos) {
    params.set("incluirInactivos", "true");
  }

  if (orden) {
    params.set("orden", orden);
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

export function formatearFecha(fecha: string): string {
  const valor = new Date(fecha);
  if (Number.isNaN(valor.getTime())) {
    return fecha;
  }

  return new Intl.DateTimeFormat("es-PE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(valor);
}

export function aCentimos(precio: string | number): number {
  const valor = typeof precio === "number" ? precio : Number(precio);
  if (!Number.isFinite(valor)) {
    return 0;
  }

  return Math.round(valor * 100);
}

export function centimosAPrecio(centimos: number): string {
  return (centimos / 100).toFixed(2);
}
