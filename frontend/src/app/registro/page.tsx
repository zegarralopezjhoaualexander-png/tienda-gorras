import type { Metadata } from "next";
import { redirect } from "next/navigation";
import FormularioSesion from "@/components/FormularioSesion";
import { crearMetadata } from "@/lib/seo";
import { obtenerSesion } from "@/lib/servidor";

export const dynamic = "force-dynamic";

export const metadata: Metadata = crearMetadata({
  titulo: "Crear cuenta",
  descripcion: "Regístrate para comprar gorras y accesorios en línea.",
  ruta: "/registro",
  indexar: false,
});

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function obtenerDestino(valor: string | string[] | undefined): string {
  const candidato = Array.isArray(valor) ? valor[0] : valor;
  if (
    typeof candidato === "string" &&
    candidato.startsWith("/") &&
    !candidato.startsWith("//")
  ) {
    return candidato;
  }
  return "/";
}

export default async function RegistroPage({ searchParams }: Props) {
  const params = await searchParams;
  const next = obtenerDestino(params.next);
  const usuario = await obtenerSesion();

  if (usuario) {
    redirect(next);
  }

  return (
    <div className="mx-auto flex w-full max-w-md flex-col px-4 py-14 sm:px-6">
      <div className="rounded-3xl border border-borde bg-superficie p-6 shadow-[var(--sombra)] sm:p-8">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-acento">
          Únete a la tienda
        </p>
        <h1 className="mt-2 text-3xl font-black tracking-tight text-principal">
          Crear cuenta
        </h1>
        <p className="mt-2 text-sm leading-6 text-texto/65">
          Crea tu cuenta para guardar tus pedidos y comprar de forma rápida y
          segura.
        </p>
        <div className="mt-7">
          <FormularioSesion modo="registro" next={next} />
        </div>
      </div>
    </div>
  );
}
