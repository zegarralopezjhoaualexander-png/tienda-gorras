import type { Metadata } from "next";
import GestionPedidos from "@/components/admin/GestionPedidos";
import type { Pedido, PedidosResponse } from "@/lib/api";
import { crearMetadata } from "@/lib/seo";
import { fetchBackendConSesion, leerMensajeError } from "@/lib/servidor";

export const dynamic = "force-dynamic";

export const metadata: Metadata = crearMetadata({
  titulo: "Admin · Pedidos",
  descripcion: "Gestión de pedidos y estados de la tienda.",
  ruta: "/admin/pedidos",
  indexar: false,
});

export default async function AdminPedidosPage() {
  let pedidos: Pedido[] = [];
  let total = 0;
  let error = "";

  const response = await fetchBackendConSesion(
    "/api/pedidos?page=1&limit=50"
  );

  if (!response.ok) {
    error = await leerMensajeError(
      response,
      "No pudimos cargar los pedidos."
    );
  } else {
    const data = (await response.json()) as PedidosResponse;
    pedidos = data.data;
    total = data.meta.total;
  }

  return (
    <GestionPedidos
      pedidosIniciales={pedidos}
      totalInicial={total}
      errorInicial={error}
    />
  );
}
