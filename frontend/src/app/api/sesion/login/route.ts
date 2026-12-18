import { NextResponse } from "next/server";
import {
  COOKIE_SESION,
  DURACION_SESION_SEGUNDOS,
  fetchBackend,
  leerMensajeError,
} from "@/lib/servidor";

export async function POST(request: Request) {
  let body: { email?: string; password?: string };

  try {
    body = (await request.json()) as { email?: string; password?: string };
  } catch {
    return NextResponse.json(
      { error: "Datos de inicio de sesión inválidos" },
      { status: 400 }
    );
  }

  if (!body.email || !body.password) {
    return NextResponse.json(
      { error: "El email y la contraseña son obligatorios" },
      { status: 400 }
    );
  }

  const response = await fetchBackend("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({
      email: body.email,
      password: body.password,
    }),
  });

  if (!response.ok) {
    const error = await leerMensajeError(response, "Credenciales inválidas");
    return NextResponse.json({ error }, { status: response.status });
  }

  const data = (await response.json()) as { token?: string };

  if (!data.token) {
    return NextResponse.json(
      { error: "No se pudo iniciar sesión. Intenta nuevamente." },
      { status: 502 }
    );
  }

  const respuesta = NextResponse.json({ ok: true });
  respuesta.cookies.set(COOKIE_SESION, data.token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: DURACION_SESION_SEGUNDOS,
  });

  return respuesta;
}
