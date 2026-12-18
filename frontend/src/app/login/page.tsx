import type { Metadata } from "next";
import { redirect } from "next/navigation";
import FormularioSesion from "@/components/FormularioSesion";
import { crearMetadata } from "@/lib/seo";
import { obtenerSesion } from "@/lib/servidor";

export const dynamic = "force-dynamic";

export const metadata: Metadata = crearMetadata({
  titulo: "Ingresar",
  descripcion: "Inicia sesión en tu cuenta para comprar y revisar tus pedidos.",
  ruta: "/login",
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

export default async function LoginPage({ searchParams }: Props) {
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
          Tu cuenta
        </p>
        <h1 className="mt-2 text-3xl font-black tracking-tight text-principal">
          Iniciar sesión
        </h1>
        <p className="mt-2 text-sm leading-6 text-texto/65">
          Ingresa para finalizar tus compras y consultar el estado de tus
          pedidos.
        </p>
        <div className="mt-7">
          <FormularioSesion modo="login" next={next} />
        </div>
      </div>
    </div>
  );
}
