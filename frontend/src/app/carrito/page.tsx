import type { Metadata } from "next";
import CarritoContenido from "@/components/CarritoContenido";
import { crearMetadata } from "@/lib/seo";

export const metadata: Metadata = crearMetadata({
  titulo: "Carrito",
  descripcion: "Revisa los productos de tu carrito antes de finalizar la compra.",
  ruta: "/carrito",
  indexar: false,
});

export default function CarritoPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <header className="mb-8 space-y-2">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-acento">
          Tus productos
        </p>
        <h1 className="text-3xl font-black tracking-tight text-principal sm:text-4xl">
          Carrito de compras
        </h1>
      </header>
      <CarritoContenido />
    </div>
  );
}
