import { ApiError, type ErrorCampo } from "@/lib/api";

type OpcionesSolicitud = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
};

export async function solicitarApi<T>(
  path: string,
  { method = "GET", body }: OpcionesSolicitud = {}
): Promise<T> {
  let response: Response;

  try {
    response = await fetch(`/api/proxy${path}`, {
      method,
      headers: body !== undefined ? { "Content-Type": "application/json" } : undefined,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      cache: "no-store",
    });
  } catch {
    throw new ApiError(
      "No pudimos conectar con la tienda. Intenta nuevamente en unos minutos.",
      503
    );
  }

  let cuerpo: unknown = null;
  const texto = await response.text();

  if (texto) {
    try {
      cuerpo = JSON.parse(texto);
    } catch {
      cuerpo = null;
    }
  }

  if (!response.ok) {
    const cuerpoError = (cuerpo ?? {}) as {
      error?: unknown;
      errores?: unknown;
    };
    const mensaje =
      typeof cuerpoError.error === "string"
        ? cuerpoError.error
        : `La tienda respondió con un error (${response.status}).`;
    const errores: ErrorCampo[] = Array.isArray(cuerpoError.errores)
      ? cuerpoError.errores.filter(
          (item): item is ErrorCampo =>
            typeof item === "object" &&
            item !== null &&
            typeof (item as { campo?: unknown }).campo === "string" &&
            typeof (item as { mensaje?: unknown }).mensaje === "string"
        )
      : [];

    throw new ApiError(mensaje, response.status, errores);
  }

  return cuerpo as T;
}
