import type { ReactNode } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { obtenerSesion } from "@/lib/servidor";

export const dynamic = "force-dynamic";

const enlacesAdmin = [
  { href: "/admin", label: "Resumen" },
  { href: "/admin/productos", label: "Productos" },
  { href: "/admin/pedidos", label: "Pedidos" },
  { href: "/admin/reclamos", label: "Reclamos" },
  { href: "/admin/cupones", label: "Cupones" },
  { href: "/admin/categorias", label: "Categorías" },
];

export default async function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  const usuario = await obtenerSesion();

  if (!usuario) {
    redirect("/login?next=/admin");
  }

  if (usuario.rol !== "admin") {
    redirect("/");
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid gap-6 lg:grid-cols-[230px_1fr] lg:items-start">
        <aside className="rounded-3xl border border-borde bg-superficie p-3 shadow-sm lg:sticky lg:top-28">
          <div className="hidden px-3 pb-3 pt-2 lg:block">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-acento">
              Administración
            </p>
            <p className="mt-1 truncate text-sm font-bold text-principal">
              {usuario.nombre}
            </p>
            <p className="truncate text-xs text-texto/55">{usuario.email}</p>
          </div>
          <nav
            aria-label="Navegación del panel"
            className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0"
          >
            {enlacesAdmin.map((enlace) => (
              <Link
                key={enlace.href}
                href={enlace.href}
                className="whitespace-nowrap rounded-2xl px-4 py-2.5 text-sm font-semibold text-texto/75 transition-colors hover:bg-fondo hover:text-principal"
              >
                {enlace.label}
              </Link>
            ))}
            <Link
              href="/"
              className="whitespace-nowrap rounded-2xl px-4 py-2.5 text-sm font-semibold text-acento transition-colors hover:bg-acento/10"
            >
              Ir a la tienda
            </Link>
          </nav>
        </aside>
        <section className="min-w-0">{children}</section>
      </div>
    </div>
  );
}
