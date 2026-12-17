import Link from "next/link";
import { marca } from "@/config/marca";

export default function Footer() {
  const anio = new Date().getFullYear();

  return (
    <footer className="mt-20 border-t border-borde bg-superficie">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr] lg:px-8">
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-principal text-sm font-black text-white">
              TM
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
      </div>

      <div className="border-t border-borde/80 px-4 py-5 text-center text-xs text-texto/55 sm:px-6 lg:px-8">
        © {anio} {marca.nombre}. Todos los derechos reservados.
      </div>
    </footer>
  );
}
