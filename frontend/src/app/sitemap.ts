import type { MetadataRoute } from "next";
import { listarProductos, type Producto } from "@/lib/api";
import { urlAbsoluta } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const ahora = new Date();

  const paginasEstaticas: MetadataRoute.Sitemap = [
    {
      url: urlAbsoluta("/"),
      lastModified: ahora,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: urlAbsoluta("/productos"),
      lastModified: ahora,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: urlAbsoluta("/contacto"),
      lastModified: ahora,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: urlAbsoluta("/libro-de-reclamaciones"),
      lastModified: ahora,
      changeFrequency: "yearly",
      priority: 0.4,
    },
    {
      url: urlAbsoluta("/terminos"),
      lastModified: ahora,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: urlAbsoluta("/privacidad"),
      lastModified: ahora,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: urlAbsoluta("/cambios-y-devoluciones"),
      lastModified: ahora,
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];

  let productos: Producto[] = [];

  try {
    const respuesta = await listarProductos({ page: 1, limit: 50 });
    productos = respuesta.data;
  } catch {
    productos = [];
  }

  const paginasProductos: MetadataRoute.Sitemap = productos.map((producto) => ({
    url: urlAbsoluta(`/productos/${producto.id}`),
    lastModified: ahora,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  return [...paginasEstaticas, ...paginasProductos];
}
