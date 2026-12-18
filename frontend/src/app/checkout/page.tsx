import type { Metadata } from "next";
import { redirect } from "next/navigation";
import CheckoutForm from "@/components/CheckoutForm";
import { obtenerSesion } from "@/lib/servidor";
import { crearMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = crearMetadata({
  titulo: "Checkout",
  descripcion: "Completa tus datos de envío y confirma tu pedido.",
  ruta: "/checkout",
  indexar: false,
});

export default async function CheckoutPage() {
  const usuario = await obtenerSesion();

  if (!usuario) {
    redirect("/login?next=/checkout");
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <header className="mb-8 space-y-2">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-acento">
          Último paso
        </p>
        <h1 className="text-3xl font-black tracking-tight text-principal sm:text-4xl">
          Finalizar pedido
        </h1>
        <p className="max-w-xl text-sm leading-6 text-texto/65">
          Revisa tus datos de envío, elige tu método de pago y confirma tu
          compra.
        </p>
      </header>
      <CheckoutForm usuario={usuario} />
    </div>
  );
}
