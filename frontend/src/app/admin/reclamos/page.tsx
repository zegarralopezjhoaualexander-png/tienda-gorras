import type { Metadata } from "next";
import GestionReclamos from "@/components/admin/GestionReclamos";
import type { Reclamo, ReclamosResponse } from "@/lib/api";
import { crearMetadata } from "@/lib/seo";
import { fetchBackendConSesion, leerMensajeError } from "@/lib/servidor";

export const dynamic = "force-dynamic";

export const metadata: Metadata = crearMetadata({
  titulo: "Admin · Reclamos",
  descripcion:
    "Gestión de reclamos y quejas del Libro de Reclamaciones de la tienda.",
  ruta: "/admin/reclamos",
  indexar: false,
});

export default async function AdminReclamosPage() {
  let reclamos: Reclamo[] = [];
  let total = 0;
  let error = "";

  const response = await fetchBackendConSesion(
    "/api/reclamos?page=1&limit=50"
  );

  if (!response.ok) {
    error = await leerMensajeError(
      response,
      "No pudimos cargar los reclamos."
    );
  } else {
    const data = (await response.json()) as ReclamosResponse;
    reclamos = data.data;
    total = data.meta.total;
  }

  return (
    <GestionReclamos
      reclamosIniciales={reclamos}
      totalInicial={total}
      errorInicial={error}
    />
  );
}
