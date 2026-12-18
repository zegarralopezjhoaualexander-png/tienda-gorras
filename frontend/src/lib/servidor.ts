import { cookies } from "next/headers";
import type { Usuario } from "@/lib/api";

export const COOKIE_SESION = "sesion_token";
export const DURACION_SESION_SEGUNDOS = 60 * 60 * 24 * 7;

export const API_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "http://localhost:3000";

export async function obtenerTokenSesion(): Promise<string | undefined> {
  const cookieStore = await cookies();
  return cookieStore.get(COOKIE_SESION)?.value;
}

export async function fetchBackend(
  path: string,
  init: RequestInit = {},
  token?: string | null
): Promise<Response> {
  const headers = new Headers(init.headers);

  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  try {
    return await fetch(`${API_URL}${path}`, {
      ...init,
      headers,
      cache: "no-store",
    });
  } catch {
    return Response.json(
      { error: "No pudimos conectar con el servidor. Intenta nuevamente." },
      { status: 503 }
    );
  }
}

export async function fetchBackendConSesion(
  path: string,
  init: RequestInit = {}
): Promise<Response> {
  const token = await obtenerTokenSesion();
  return fetchBackend(path, init, token);
}

export async function obtenerSesion(): Promise<Usuario | null> {
  const token = await obtenerTokenSesion();
  if (!token) {
    return null;
  }

  try {
    const response = await fetchBackend("/api/auth/perfil", {}, token);
    if (!response.ok) {
      return null;
    }

    const body = (await response.json()) as { usuario?: Usuario };
    return body.usuario ?? null;
  } catch {
    return null;
  }
}

export async function leerMensajeError(
  response: Response,
  mensajePorDefecto: string
): Promise<string> {
  try {
    const body = (await response.json()) as { error?: string };
    if (typeof body?.error === "string" && body.error.trim()) {
      return body.error;
    }
  } catch {
    // La respuesta no era JSON; usamos el mensaje por defecto.
  }

  return mensajePorDefecto;
}
