import { NextResponse } from "next/server";
import { fetchBackend, obtenerTokenSesion } from "@/lib/servidor";

const PREFIJOS_PERMITIDOS = new Set([
  "pedidos",
  "cupones",
  "productos",
  "variantes",
  "categorias",
  "admin",
  "reclamos",
]);

type Context = {
  params: Promise<{ ruta: string[] }>;
};

async function reenviar(request: Request, context: Context) {
  const { ruta } = await context.params;

  if (ruta.length === 0 || !PREFIJOS_PERMITIDOS.has(ruta[0])) {
    return NextResponse.json({ error: "Ruta no permitida" }, { status: 404 });
  }

  const url = new URL(request.url);
  const query = url.search;
  const token = await obtenerTokenSesion();
  const metodo = request.method;
  const tieneBody = metodo !== "GET" && metodo !== "HEAD";
  const body = tieneBody ? await request.text() : undefined;

  const headers = new Headers();
  if (tieneBody) {
    headers.set(
      "Content-Type",
      request.headers.get("content-type") ?? "application/json"
    );
  }

  const response = await fetchBackend(
    `/api/${ruta.join("/")}${query}`,
    {
      method: metodo,
      headers,
      body: body && body.length > 0 ? body : undefined,
    },
    token
  );

  const texto = await response.text();
  return new NextResponse(texto, {
    status: response.status,
    headers: {
      "Content-Type":
        response.headers.get("content-type") ?? "application/json",
    },
  });
}

export async function GET(request: Request, context: Context) {
  return reenviar(request, context);
}

export async function POST(request: Request, context: Context) {
  return reenviar(request, context);
}

export async function PUT(request: Request, context: Context) {
  return reenviar(request, context);
}

export async function PATCH(request: Request, context: Context) {
  return reenviar(request, context);
}

export async function DELETE(request: Request, context: Context) {
  return reenviar(request, context);
}
