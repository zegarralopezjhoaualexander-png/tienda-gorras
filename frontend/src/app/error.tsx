"use client";

import Link from "next/link";

export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col items-center px-4 py-24 text-center sm:px-6">
      <span className="rounded-full bg-red-50 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-red-600">
        Algo salió mal
      </span>
      <h1 className="mt-5 text-4xl font-black tracking-tight text-principal sm:text-5xl">
        No pudimos cargar esta página
      </h1>
      <p className="mt-4 max-w-md text-base leading-7 text-texto/65">
        Ocurrió un problema al conectar con la tienda. Puedes intentar
        nuevamente o volver al inicio mientras lo solucionamos.
      </p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center justify-center rounded-full bg-principal px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-principal/90"
        >
          Intentar de nuevo
        </button>
        <Link
          href="/"
          className="inline-flex items-center justify-center rounded-full border border-borde bg-superficie px-6 py-3 text-sm font-bold text-principal transition-colors hover:border-acento hover:text-acento"
        >
          Ir al inicio
        </Link>
      </div>
    </div>
  );
}
