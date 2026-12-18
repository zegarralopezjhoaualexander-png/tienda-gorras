import type { ReactNode } from "react";
import Link from "next/link";
import { marca } from "@/config/marca";

export function SeccionLegal({
  titulo,
  children,
}: {
  titulo: string;
  children: ReactNode;
}) {
  return (
    <section className="space-y-3">
      <h2 className="text-xl font-black tracking-tight text-principal">
        {titulo}
      </h2>
      <div className="space-y-3 text-sm leading-7 text-texto/75 sm:text-base">
        {children}
      </div>
    </section>
  );
}

export function ListaLegal({ children }: { children: ReactNode }) {
  return <ul className="list-disc space-y-2 pl-5">{children}</ul>;
}

export default function ContenidoLegal({
  titulo,
  introduccion,
  children,
}: {
  titulo: string;
  introduccion: string;
  children: ReactNode;
}) {
  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <header className="max-w-3xl space-y-3">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-acento">
          Información legal
        </p>
        <h1 className="text-3xl font-black tracking-tight text-principal sm:text-4xl">
          {titulo}
        </h1>
        <p className="text-sm leading-7 text-texto/75 sm:text-base">
          {introduccion}
        </p>
        <p className="text-xs text-texto/70">
          Última actualización: diciembre de 2026
        </p>
      </header>

      <article className="mt-8 space-y-8 rounded-3xl border border-borde bg-superficie p-6 shadow-sm sm:p-8">
        {children}
      </article>

      <footer className="mt-8 rounded-3xl border border-borde bg-superficie p-5 text-sm leading-7 text-texto/75 sm:p-6">
        <h2 className="text-base font-black text-principal">
          ¿Tienes dudas o deseas presentar un reclamo?
        </h2>
        <p className="mt-2">
          Escríbenos a{" "}
          <a
            href={`mailto:${marca.contacto.email}`}
            className="font-semibold text-principal underline decoration-acento/60 underline-offset-4 transition-colors hover:text-acento"
          >
            {marca.contacto.email}
          </a>{" "}
          o registra tu caso en el{" "}
          <Link
            href="/libro-de-reclamaciones"
            className="font-semibold text-principal underline decoration-acento/60 underline-offset-4 transition-colors hover:text-acento"
          >
            Libro de Reclamaciones
          </Link>
          .
        </p>
        <nav
          aria-label="Enlaces legales"
          className="mt-4 flex flex-wrap gap-x-5 gap-y-2 font-bold text-principal"
        >
          <Link
            href="/terminos"
            className="transition-colors hover:text-acento"
          >
            Términos y condiciones
          </Link>
          <Link
            href="/privacidad"
            className="transition-colors hover:text-acento"
          >
            Política de privacidad
          </Link>
          <Link
            href="/cambios-y-devoluciones"
            className="transition-colors hover:text-acento"
          >
            Cambios y devoluciones
          </Link>
        </nav>
      </footer>
    </div>
  );
}
