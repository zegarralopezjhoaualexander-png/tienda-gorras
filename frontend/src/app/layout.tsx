import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Manrope } from "next/font/google";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { CartProvider } from "@/components/CartProvider";
import { marca } from "@/config/marca";
import { obtenerSesion } from "@/lib/servidor";
import { SITE_URL, urlAbsoluta } from "@/lib/site";
import "./globals.css";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${marca.nombre} | ${marca.eslogan}`,
    template: `%s | ${marca.nombre}`,
  },
  description:
    "Tienda de gorras y accesorios con diseño moderno, calidad y envíos a todo el país.",
  keywords: ["gorras", "accesorios", "tienda online", "moda", marca.nombre],
  alternates: { canonical: "/" },
  openGraph: {
    title: `${marca.nombre} | ${marca.eslogan}`,
    description:
      "Descubre gorras y accesorios pensados para acompañar tu estilo todos los días.",
    url: urlAbsoluta("/"),
    siteName: marca.nombre,
    type: "website",
    locale: "es_PE",
    images: [
      {
        url: urlAbsoluta("/logo.png"),
        alt: `Logo de ${marca.nombre}`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${marca.nombre} | ${marca.eslogan}`,
    description:
      "Descubre gorras y accesorios pensados para acompañar tu estilo todos los días.",
  },
};

export default async function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  const usuario = await obtenerSesion();

  return (
    <html lang="es" className={`${manrope.variable} h-full`}>
      <body className="flex min-h-full flex-col bg-fondo font-sans text-texto antialiased">
        <a
          href="#contenido-principal"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-principal focus:px-5 focus:py-3 focus:text-sm focus:font-bold focus:text-white focus:shadow-lg"
        >
          Saltar al contenido principal
        </a>
        <CartProvider>
          <Header usuario={usuario} />
          <main id="contenido-principal" tabIndex={-1} className="flex-1 outline-none">
            {children}
          </main>
          <Footer />
        </CartProvider>
      </body>
    </html>
  );
}
