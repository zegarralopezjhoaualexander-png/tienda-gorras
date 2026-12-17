import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Manrope } from "next/font/google";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { marca } from "@/config/marca";
import "./globals.css";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("http://localhost:3001"),
  title: {
    default: `${marca.nombre} | ${marca.eslogan}`,
    template: `%s | ${marca.nombre}`,
  },
  description:
    "Tienda de gorras y accesorios con diseño moderno, calidad y envíos a todo el país.",
  keywords: ["gorras", "accesorios", "tienda online", "moda", marca.nombre],
  openGraph: {
    title: `${marca.nombre} | ${marca.eslogan}`,
    description:
      "Descubre gorras y accesorios pensados para acompañar tu estilo todos los días.",
    type: "website",
    locale: "es_PE",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es" className={`${manrope.variable} h-full`}>
      <body className="flex min-h-full flex-col bg-fondo font-sans text-texto antialiased">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
