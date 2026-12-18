import type { Metadata } from "next";
import FormularioLibroReclamaciones from "@/components/FormularioLibroReclamaciones";
import { marca } from "@/config/marca";
import { crearMetadata } from "@/lib/seo";

export const metadata: Metadata = crearMetadata({
  titulo: "Libro de Reclamaciones",
  descripcion: `Registra un reclamo o queja sobre tus compras en ${marca.nombre} y obtén tu número de hoja de reclamación.`,
  ruta: "/libro-de-reclamaciones",
});

export default function LibroDeReclamacionesPage() {
  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <header className="max-w-3xl space-y-3">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-acento">
          Atención al consumidor
        </p>
        <h1 className="text-3xl font-black tracking-tight text-principal sm:text-4xl">
          Libro de Reclamaciones
        </h1>
        <p className="text-sm leading-7 text-texto/75 sm:text-base">
          Conforme al Código de Protección y Defensa del Consumidor (Ley N.°
          29571), ponemos a tu disposición este Libro de Reclamaciones virtual
          para registrar reclamos sobre nuestros productos o quejas sobre la
          atención recibida.
        </p>
        <p className="rounded-2xl border border-acento/25 bg-acento/10 px-4 py-3 text-sm leading-6 text-texto/80">
          Al enviar el formulario recibirás un{" "}
          <strong className="font-bold text-principal">
            número de hoja de reclamación
          </strong>{" "}
          con el formato <strong className="font-bold text-principal">LR-000000</strong>.
          Consérvalo para dar seguimiento a tu caso.
        </p>
      </header>

      <div className="mt-8">
        <FormularioLibroReclamaciones />
      </div>

      <p className="mt-6 text-sm leading-7 text-texto/75">
        También puedes comunicarte con nosotros escribiendo a{" "}
        <a
          href={`mailto:${marca.contacto.email}`}
          className="font-semibold text-principal underline underline-offset-4 hover:text-acento"
        >
          {marca.contacto.email}
        </a>{" "}
        o llamando al{" "}
        <a
          href={`tel:${marca.contacto.telefono.replace(/\s/g, "")}`}
          className="font-semibold text-principal underline underline-offset-4 hover:text-acento"
        >
          {marca.contacto.telefono}
        </a>
        .
      </p>
    </div>
  );
}
