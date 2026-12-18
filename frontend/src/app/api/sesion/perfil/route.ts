import { NextResponse } from "next/server";
import { fetchBackend, obtenerTokenSesion } from "@/lib/servidor";

export async function GET() {
  const token = await obtenerTokenSesion();

  if (!token) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  const response = await fetchBackend("/api/auth/perfil", {}, token);
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    return NextResponse.json(
      { error: data?.error ?? "No autenticado" },
      { status: response.status }
    );
  }

  return NextResponse.json({ usuario: data?.usuario });
}
