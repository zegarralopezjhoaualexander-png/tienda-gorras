import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col items-center px-4 py-24 text-center sm:px-6">
      <span className="rounded-full bg-acento/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-acento">
        Error 404
      </span>
      <h1 className="mt-5 text-4xl font-black tracking-tight text-principal sm:text-5xl">
        No encontramos esta página
      </h1>
      <p className="mt-4 max-w-md text-base leading-7 text-texto/65">
        Es posible que el producto haya sido retirado o que la dirección no
        exista. Te invitamos a volver al catálogo para seguir explorando.
      </p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Link
          href="/productos"
          className="inline-flex items-center justify-center rounded-full bg-principal px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-principal/90"
        >
          Ver productos
        </Link>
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
