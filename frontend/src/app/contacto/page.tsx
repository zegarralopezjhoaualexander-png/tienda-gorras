import type { Metadata } from "next";
import Link from "next/link";
import { marca } from "@/config/marca";
import { crearMetadata } from "@/lib/seo";

export const metadata: Metadata = crearMetadata({
  titulo: "Contacto",
  descripcion: `Comunícate con ${marca.nombre}: dirección, teléfono, WhatsApp, correo y horario de atención.`,
  ruta: "/contacto",
});

const mensajeWhatsApp = "Hola, quiero hacer una consulta sobre sus productos.";

function IconoUbicacion() {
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
      <path d="M12 21s7-5.2 7-11a7 7 0 1 0-14 0c0 5.8 7 11 7 11Z" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
  );
}

function IconoTelefono() {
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
      <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2Z" />
    </svg>
  );
}

function IconoCorreo() {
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
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </svg>
  );
}

function IconoReloj() {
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
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}

function IconoWhatsApp() {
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
      <path d="M20 11.5A8.5 8.5 0 0 1 7.5 19L4 20l1-3.5A8.5 8.5 0 1 1 20 11.5Z" />
      <path d="M9 9.5c0 3 2.5 5.5 5.5 5.5.6 0 1.2-.6 1.2-1.2l-1.6-.8-.9.9a4.2 4.2 0 0 1-2.1-2.1l.9-.9-.8-1.6c-.6 0-1.2.6-1.2 1.2Z" />
    </svg>
  );
}

export default function ContactoPage() {
  const urlWhatsApp = `https://wa.me/${marca.whatsapp}?text=${encodeURIComponent(mensajeWhatsApp)}`;

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <header className="max-w-2xl space-y-3">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-acento">
          Estamos para ayudarte
        </p>
        <h1 className="text-3xl font-black tracking-tight text-principal sm:text-4xl">
          Contacto
        </h1>
        <p className="text-sm leading-7 text-texto/75 sm:text-base">
          ¿Tienes una consulta sobre un producto, tu pedido o un cambio?
          Escríbenos o visítanos en nuestra dirección de atención.
        </p>
      </header>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
        <section
          aria-labelledby="titulo-datos-contacto"
          className="rounded-3xl border border-borde bg-superficie p-6 shadow-sm sm:p-8"
        >
          <h2
            id="titulo-datos-contacto"
            className="text-xl font-black text-principal"
          >
            Datos de contacto
          </h2>
          <ul className="mt-5 space-y-5 text-sm leading-6 text-texto/80">
            <li className="flex gap-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-acento/10 text-acento">
                <IconoUbicacion />
              </span>
              <div>
                <p className="font-bold text-principal">Dirección</p>
                <p className="mt-0.5">{marca.contacto.direccion}</p>
              </div>
            </li>
            <li className="flex gap-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-acento/10 text-acento">
                <IconoTelefono />
              </span>
              <div>
                <p className="font-bold text-principal">Teléfono</p>
                <a
                  href={`tel:${marca.contacto.telefono.replace(/\s/g, "")}`}
                  className="mt-0.5 inline-block transition-colors hover:text-acento"
                >
                  {marca.contacto.telefono}
                </a>
              </div>
            </li>
            <li className="flex gap-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-acento/10 text-acento">
                <IconoCorreo />
              </span>
              <div>
                <p className="font-bold text-principal">Correo electrónico</p>
                <a
                  href={`mailto:${marca.contacto.email}`}
                  className="mt-0.5 inline-block break-all transition-colors hover:text-acento"
                >
                  {marca.contacto.email}
                </a>
              </div>
            </li>
            <li className="flex gap-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-acento/10 text-acento">
                <IconoReloj />
              </span>
              <div>
                <p className="font-bold text-principal">Horario de atención</p>
                <p className="mt-0.5">{marca.contacto.horarioAtencion}</p>
              </div>
            </li>
          </ul>
        </section>

        <aside className="space-y-5 rounded-3xl border border-borde bg-superficie p-6 shadow-[var(--sombra)] sm:p-8">
          <h2 className="text-xl font-black text-principal">
            Escríbenos por WhatsApp
          </h2>
          <p className="text-sm leading-7 text-texto/75">
            Te responderemos en nuestro horario de atención para ayudarte con
            tu compra.
          </p>
          <a
            href={urlWhatsApp}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-green-600 px-6 py-3.5 text-sm font-bold text-white transition-colors hover:bg-green-700"
          >
            <IconoWhatsApp />
            Escribir por WhatsApp
          </a>
          <p className="text-xs leading-6 text-texto/70">
            También puedes registrar un reclamo o queja en nuestro{" "}
            <Link
              href="/libro-de-reclamaciones"
              className="font-bold text-principal underline underline-offset-4 hover:text-acento"
            >
              Libro de Reclamaciones
            </Link>
            .
          </p>
        </aside>
      </div>
    </div>
  );
}
