import Link from "next/link";
import Image from "next/image";
import { marca } from "@/config/marca";

function IconoLibro() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="h-4 w-4 shrink-0"
    >
      <path d="M5 4.5A2.5 2.5 0 0 1 7.5 2H19v17H7.5A2.5 2.5 0 0 0 5 21.5v-17Z" />
      <path d="M5 19.5A2.5 2.5 0 0 1 7.5 17H19" />
      <path d="M9 6h6M9 10h6" />
    </svg>
  );
}

const enlacesLegales = [
  { href: "/terminos", label: "Términos y condiciones" },
  { href: "/privacidad", label: "Política de privacidad" },
  { href: "/cambios-y-devoluciones", label: "Cambios y devoluciones" },
];

export default function Footer() {
  const anio = new Date().getFullYear();

  return (
    <footer className="mt-20 border-t border-borde bg-superficie">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-[1.4fr_0.8fr_1fr_0.9fr] lg:px-8">
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full border border-borde bg-superficie">
              <Image
                src="/logo.png"
                alt={`Logo de ${marca.nombre}`}
                fill
                sizes="48px"
                className="object-cover"
              />
            </span>
            <div>
              <p className="text-base font-extrabold text-principal">
                {marca.nombre}
              </p>
              <p className="text-sm text-texto/60">{marca.eslogan}</p>
            </div>
          </div>
          <p className="max-w-sm text-sm leading-6 text-texto/65">
            Diseñamos gorras cómodas y versátiles para acompañarte todos los
            días. Calidad, estilo y atención cercana en cada pedido.
          </p>
        </div>

        <div className="space-y-3">
          <h2 className="text-sm font-bold uppercase tracking-[0.18em] text-principal">
            Navegación
          </h2>
          <ul className="space-y-2 text-sm text-texto/70">
            {marca.navegacion.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="transition-colors hover:text-acento"
                >
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href="/productos"
                className="transition-colors hover:text-acento"
              >
                Ver colección
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-3">
          <h2 className="text-sm font-bold uppercase tracking-[0.18em] text-principal">
            Contacto
          </h2>
          <ul className="space-y-2 text-sm text-texto/70">
            <li>
              <a
                href={`mailto:${marca.contacto.email}`}
                className="transition-colors hover:text-acento"
              >
                {marca.contacto.email}
              </a>
            </li>
            <li>
              <a
                href={`tel:${marca.contacto.telefono.replace(/\s/g, "")}`}
                className="transition-colors hover:text-acento"
              >
                {marca.contacto.telefono}
              </a>
            </li>
            <li>{marca.contacto.direccion}</li>
            <li>{marca.contacto.instagram}</li>
          </ul>
        </div>

        <div className="space-y-3">
          <h2 className="text-sm font-bold uppercase tracking-[0.18em] text-principal">
            Legal
          </h2>
          <ul className="space-y-2 text-sm text-texto/70">
            {enlacesLegales.map((enlace) => (
              <li key={enlace.href}>
                <Link
                  href={enlace.href}
                  className="transition-colors hover:text-acento"
                >
                  {enlace.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-borde/80">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-4 px-4 py-5 text-xs text-texto/55 sm:flex-row sm:px-6 lg:px-8">
          <p>
            © {anio} {marca.nombre}. Todos los derechos reservados.
          </p>
          <Link
            href="/libro-de-reclamaciones"
            className="inline-flex items-center gap-2 rounded-full border border-borde bg-fondo px-4 py-2 text-xs font-bold text-principal transition-colors hover:border-acento hover:text-acento"
          >
            <IconoLibro />
            Libro de Reclamaciones
          </Link>
        </div>
      </div>
    </footer>
  );
}
