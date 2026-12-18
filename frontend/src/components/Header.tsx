"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { marca } from "@/config/marca";
import type { Usuario } from "@/lib/api";
import { useCarrito } from "@/components/CartProvider";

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

function IconoMenu() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      aria-hidden="true"
      className="h-5 w-5"
    >
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  );
}

function IconoCerrar() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      aria-hidden="true"
      className="h-5 w-5"
    >
      <path d="m6 6 12 12M18 6 6 18" />
    </svg>
  );
}

function IconoUsuario() {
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
      <circle cx="12" cy="8" r="3.5" />
      <path d="M5 20a7 7 0 0 1 14 0" />
    </svg>
  );
}

export default function Header({ usuario }: { usuario: Usuario | null }) {
  const router = useRouter();
  const { totalUnidades } = useCarrito();
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [menuMovilAbierto, setMenuMovilAbierto] = useState(false);
  const [saliendo, setSaliendo] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const menuMovilRef = useRef<HTMLDivElement | null>(null);
  const botonMenuMovilRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!menuAbierto) {
      return;
    }

    const cerrarConClick = (event: MouseEvent) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target as Node)
      ) {
        setMenuAbierto(false);
      }
    };

    const cerrarConEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuAbierto(false);
      }
    };

    document.addEventListener("mousedown", cerrarConClick);
    document.addEventListener("keydown", cerrarConEscape);

    return () => {
      document.removeEventListener("mousedown", cerrarConClick);
      document.removeEventListener("keydown", cerrarConEscape);
    };
  }, [menuAbierto]);

  useEffect(() => {
    if (!menuMovilAbierto) {
      return;
    }

    const cerrarConClick = (event: MouseEvent) => {
      const objetivo = event.target as Node;
      if (
        menuMovilRef.current?.contains(objetivo) ||
        botonMenuMovilRef.current?.contains(objetivo)
      ) {
        return;
      }
      setMenuMovilAbierto(false);
    };

    const cerrarConEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuMovilAbierto(false);
        botonMenuMovilRef.current?.focus();
      }
    };

    document.addEventListener("mousedown", cerrarConClick);
    document.addEventListener("keydown", cerrarConEscape);

    return () => {
      document.removeEventListener("mousedown", cerrarConClick);
      document.removeEventListener("keydown", cerrarConEscape);
    };
  }, [menuMovilAbierto]);

  const cerrarSesion = async () => {
    setSaliendo(true);
    try {
      await fetch("/api/sesion/logout", { method: "POST" });
      setMenuAbierto(false);
      router.push("/");
      router.refresh();
    } finally {
      setSaliendo(false);
    }
  };

  return (
    <header className="sticky top-0 z-50 border-b border-borde/80 bg-superficie/90 backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6 sm:py-4 lg:px-8">
        <Link
          href="/"
          className="flex items-center gap-3 rounded-xl transition-opacity hover:opacity-90"
          aria-label={`${marca.nombre}, ir al inicio`}
        >
          <span className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full border border-borde bg-superficie shadow-sm sm:h-12 sm:w-12">
            <Image
              src="/logo.png"
              alt={`Logo de ${marca.nombre}`}
              fill
              sizes="48px"
              className="object-cover"
              priority
            />
          </span>
          <span className="flex flex-col leading-tight">
            <span className="text-sm font-extrabold tracking-tight text-principal sm:text-base">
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
          <div className="hidden items-center gap-1 sm:flex">
            {marca.navegacion.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-full px-3 py-2 text-sm font-semibold text-texto/75 transition-colors hover:bg-fondo hover:text-principal sm:px-4"
              >
                {item.label}
              </Link>
            ))}
          </div>

          <button
            ref={botonMenuMovilRef}
            type="button"
            onClick={() => {
              setMenuMovilAbierto((abierto) => !abierto);
              setMenuAbierto(false);
            }}
            aria-expanded={menuMovilAbierto}
            aria-controls="menu-movil"
            aria-label={
              menuMovilAbierto
                ? "Cerrar menú de navegación"
                : "Abrir menú de navegación"
            }
            className="flex h-10 w-10 items-center justify-center rounded-full border border-borde bg-superficie text-principal transition-colors hover:border-acento hover:text-acento sm:hidden"
          >
            {menuMovilAbierto ? <IconoCerrar /> : <IconoMenu />}
          </button>

          <Link
            href="/carrito"
            aria-label={`Carrito de compras, ${totalUnidades} ${
              totalUnidades === 1 ? "producto" : "productos"
            }`}
            className="relative flex h-10 w-10 items-center justify-center rounded-full border border-borde bg-superficie text-principal transition-colors hover:border-acento hover:text-acento"
          >
            <IconoCarrito />
            {totalUnidades > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-acento px-1 text-[11px] font-bold leading-none text-white">
                {totalUnidades > 99 ? "99+" : totalUnidades}
              </span>
            )}
          </Link>

          {usuario ? (
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => {
                  setMenuAbierto((abierto) => !abierto);
                  setMenuMovilAbierto(false);
                }}
                aria-expanded={menuAbierto}
                aria-haspopup="menu"
                aria-label={`Menú de cuenta de ${usuario.nombre}`}
                className="flex items-center gap-2 rounded-full border border-borde bg-superficie px-3 py-2 text-sm font-semibold text-principal transition-colors hover:border-acento hover:text-acento"
              >
                <IconoUsuario />
                <span className="hidden max-w-28 truncate sm:inline">
                  {usuario.nombre}
                </span>
                <span aria-hidden="true" className="text-xs">
                  ▾
                </span>
              </button>

              {menuAbierto && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-52 overflow-hidden rounded-2xl border border-borde bg-superficie p-1.5 shadow-[var(--sombra)]"
                >
                  <p className="px-3 py-2 text-xs font-semibold text-texto/55">
                    {usuario.email}
                  </p>
                  <Link
                    role="menuitem"
                    href="/mis-pedidos"
                    onClick={() => setMenuAbierto(false)}
                    className="block rounded-xl px-3 py-2 text-sm font-semibold text-principal transition-colors hover:bg-fondo"
                  >
                    Mis pedidos
                  </Link>
                  {usuario.rol === "admin" && (
                    <Link
                      role="menuitem"
                      href="/admin"
                      onClick={() => setMenuAbierto(false)}
                      className="block rounded-xl px-3 py-2 text-sm font-semibold text-principal transition-colors hover:bg-fondo"
                    >
                      Panel admin
                    </Link>
                  )}
                  <button
                    type="button"
                    role="menuitem"
                    onClick={cerrarSesion}
                    disabled={saliendo}
                    className="w-full rounded-xl px-3 py-2 text-left text-sm font-semibold text-red-600 transition-colors hover:bg-red-50 disabled:opacity-60"
                  >
                    {saliendo ? "Saliendo..." : "Salir"}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              href="/login"
              className="rounded-full bg-principal px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-principal/90"
            >
              Ingresar
            </Link>
          )}
        </nav>
      </div>

      {menuMovilAbierto && (
        <div
          id="menu-movil"
          ref={menuMovilRef}
          className="border-t border-borde bg-superficie px-4 pb-4 pt-2 sm:hidden"
        >
          <nav aria-label="Navegación móvil">
            <ul className="space-y-1">
              {marca.navegacion.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setMenuMovilAbierto(false)}
                    className="block rounded-2xl px-4 py-3 text-sm font-semibold text-principal transition-colors hover:bg-fondo"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
              {usuario && (
                <li>
                  <Link
                    href="/mis-pedidos"
                    onClick={() => setMenuMovilAbierto(false)}
                    className="block rounded-2xl px-4 py-3 text-sm font-semibold text-principal transition-colors hover:bg-fondo"
                  >
                    Mis pedidos
                  </Link>
                </li>
              )}
              {usuario?.rol === "admin" && (
                <li>
                  <Link
                    href="/admin"
                    onClick={() => setMenuMovilAbierto(false)}
                    className="block rounded-2xl px-4 py-3 text-sm font-semibold text-principal transition-colors hover:bg-fondo"
                  >
                    Panel admin
                  </Link>
                </li>
              )}
            </ul>
          </nav>
        </div>
      )}
    </header>
  );
}
