import type { Metadata } from "next";
import GestionCupones from "@/components/admin/GestionCupones";
import type { Cupon } from "@/lib/api";
import { crearMetadata } from "@/lib/seo";
import { fetchBackendConSesion, leerMensajeError } from "@/lib/servidor";

export const dynamic = "force-dynamic";

export const metadata: Metadata = crearMetadata({
  titulo: "Admin · Cupones",
  descripcion: "Gestión de cupones de descuento.",
  ruta: "/admin/cupones",
  indexar: false,
});

export default async function AdminCuponesPage() {
  let cupones: Cupon[] = [];
  let error = "";

  const response = await fetchBackendConSesion("/api/cupones");

  if (!response.ok) {
    error = await leerMensajeError(
      response,
      "No pudimos cargar los cupones."
    );
  } else {
    const data = (await response.json()) as { data: Cupon[] };
    cupones = data.data;
  }

  return <GestionCupones cuponesIniciales={cupones} errorInicial={error} />;
}
