import type { MetadataRoute } from "next";
import { SITE_URL, urlAbsoluta } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/admin",
        "/api",
        "/checkout",
        "/mis-pedidos",
        "/carrito",
        "/pedido",
        "/login",
        "/registro",
      ],
    },
    sitemap: urlAbsoluta("/sitemap.xml"),
    host: SITE_URL,
  };
}
