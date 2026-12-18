export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || "http://localhost:3001"
).replace(/\/+$/, "");

export function urlAbsoluta(ruta = "/"): string {
  const normalizada = ruta.startsWith("/") ? ruta : `/${ruta}`;
  return `${SITE_URL}${normalizada}`;
}
