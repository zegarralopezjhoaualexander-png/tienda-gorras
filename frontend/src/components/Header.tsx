import Link from "next/link";
import { marca } from "@/config/marca";

function IconoCarrito() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="h-5 w-5"
    >
      <path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.6L21 7H6" />
      <circle cx="10" cy="20" r="1.2" />
      <circle cx="18" cy="20" r="1.2" />
    </svg>
  );
}

export default function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-borde/80 bg-superficie/90 backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex items-center gap-3 rounded-xl transition-opacity hover:opacity-90"
          aria-label={`${marca.nombre}, ir al inicio`}
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-principal text-sm font-black tracking-tight text-white shadow-sm">
            TM
          </span>
          <span className="flex flex-col leading-tight">
            <span className="text-base font-extrabold tracking-tight text-principal">
              {marca.nombre}
            </span>
            <span className="hidden text-xs font-medium text-texto/60 sm:block">
              {marca.eslogan}
            </span>
          </span>
        </Link>

        <nav
          aria-label="Navegación principal"
          className="flex items-center gap-1 sm:gap-2"
        >
          {marca.navegacion.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-full px-3 py-2 text-sm font-semibold text-texto/75 transition-colors hover:bg-fondo hover:text-principal sm:px-4"
            >
              {item.label}
            </Link>
          ))}
          <button
            type="button"
            aria-label="Carrito de compras, próximamente disponible"
            title="Carrito próximamente"
            className="ml-1 flex h-10 w-10 items-center justify-center rounded-full border border-borde bg-superficie text-principal transition-colors hover:border-acento hover:text-acento"
          >
            <IconoCarrito />
          </button>
        </nav>
      </div>
    </header>
  );
}
