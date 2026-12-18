import { NextResponse } from "next/server";
import {
  COOKIE_SESION,
  DURACION_SESION_SEGUNDOS,
  fetchBackend,
  leerMensajeError,
} from "@/lib/servidor";

export async function POST(request: Request) {
  let body: { nombre?: string; email?: string; password?: string };

  try {
    body = (await request.json()) as {
      nombre?: string;
      email?: string;
      password?: string;
    };
  } catch {
    return NextResponse.json(
      { error: "Datos de registro inválidos" },
      { status: 400 }
    );
  }

  if (!body.nombre || !body.email || !body.password) {
    return NextResponse.json(
      { error: "Todos los campos son obligatorios" },
      { status: 400 }
    );
  }

  const registroResponse = await fetchBackend("/api/auth/register", {
    method: "POST",
    body: JSON.stringify({
      nombre: body.nombre,
      email: body.email,
      password: body.password,
    }),
  });

  if (!registroResponse.ok) {
    const error = await leerMensajeError(
      registroResponse,
      "No se pudo crear la cuenta"
    );
    return NextResponse.json(
      { error },
      { status: registroResponse.status }
    );
  }

  const loginResponse = await fetchBackend("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({
      email: body.email,
      password: body.password,
    }),
  });

  if (!loginResponse.ok) {
    const error = await leerMensajeError(
      loginResponse,
      "La cuenta se creó, pero no se pudo iniciar sesión"
    );
    return NextResponse.json({ error }, { status: loginResponse.status });
  }

  const data = (await loginResponse.json()) as { token?: string };

  if (!data.token) {
    return NextResponse.json(
      { error: "La cuenta se creó, pero no se pudo iniciar sesión" },
      { status: 502 }
    );
  }

  const respuesta = NextResponse.json({ ok: true }, { status: 201 });
  respuesta.cookies.set(COOKIE_SESION, data.token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: DURACION_SESION_SEGUNDOS,
  });

  return respuesta;
}
