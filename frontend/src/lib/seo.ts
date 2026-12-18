import type { Metadata } from "next";
import { marca } from "@/config/marca";
import { urlAbsoluta } from "@/lib/site";

type ImagenMetadata = {
  url: string;
  alt: string;
};

type OpcionesMetadata = {
  titulo: string;
  descripcion: string;
  ruta: string;
  imagenes?: ImagenMetadata[];
  indexar?: boolean;
};

export function crearMetadata({
  titulo,
  descripcion,
  ruta,
  imagenes,
  indexar = true,
}: OpcionesMetadata): Metadata {
  return {
    title: titulo,
    description: descripcion,
    alternates: { canonical: urlAbsoluta(ruta) },
    openGraph: {
      title: `${titulo} | ${marca.nombre}`,
      description: descripcion,
      url: urlAbsoluta(ruta),
      siteName: marca.nombre,
      locale: "es_PE",
      type: "website",
      ...(imagenes && imagenes.length > 0
        ? {
            images: imagenes.map((imagen) => ({
              ...imagen,
              url: /^https?:\/\//i.test(imagen.url)
                ? imagen.url
                : urlAbsoluta(imagen.url),
            })),
          }
        : {}),
    },
    ...(indexar ? {} : { robots: { index: false, follow: false } }),
  };
}
