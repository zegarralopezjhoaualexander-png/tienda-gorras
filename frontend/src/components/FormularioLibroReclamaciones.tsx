"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ApiError,
  ETIQUETAS_TIPO_RECLAMO,
  TIPOS_RECLAMO,
  formatearFecha,
  formatearNumeroHojaReclamo,
  type Reclamo,
  type TipoReclamo,
} from "@/lib/api";
import { solicitarApi } from "@/lib/cliente";

type FormularioEstado = {
  tipo: TipoReclamo;
  nombre: string;
  documento: string;
  telefono: string;
  email: string;
  direccion: string;
  bienContratado: string;
  monto: string;
  detalle: string;
  pedidoDeseado: string;
  aceptaPrivacidad: boolean;
};

type Errores = Partial<Record<keyof FormularioEstado, string>>;

const ESTADO_INICIAL: FormularioEstado = {
  tipo: "reclamo",
  nombre: "",
  documento: "",
  telefono: "",
  email: "",
  direccion: "",
  bienContratado: "",
  monto: "",
  detalle: "",
  pedidoDeseado: "",
  aceptaPrivacidad: false,
};

const CLASE_INPUT =
  "w-full rounded-2xl border border-borde bg-fondo/60 px-4 py-3 text-sm text-principal placeholder:text-texto/50 focus:border-acento focus:bg-superficie aria-[invalid=true]:border-red-400";

const CLASE_ERROR = "text-sm font-semibold text-red-600";

function MensajeError({
  id,
  mensaje,
}: {
  id: string;
  mensaje?: string;
}) {
  if (!mensaje) {
    return null;
  }

  return (
    <p id={id} role="alert" className={CLASE_ERROR}>
      {mensaje}
    </p>
  );
}

export default function FormularioLibroReclamaciones() {
  const [formulario, setFormulario] =
    useState<FormularioEstado>(ESTADO_INICIAL);
  const [errores, setErrores] = useState<Errores>({});
  const [errorGeneral, setErrorGeneral] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [exito, setExito] = useState<{
    numeroHoja: string;
    reclamo: Reclamo;
  } | null>(null);

  const actualizar = <K extends keyof FormularioEstado>(
    campo: K,
    valor: FormularioEstado[K]
  ) => {
    setFormulario((actual) => ({ ...actual, [campo]: valor }));
    setErrores((actuales) => {
      if (!actuales[campo]) {
        return actuales;
      }
      const copia = { ...actuales };
      delete copia[campo];
      return copia;
    });
  };

  const validar = (): Errores => {
    const nuevos: Errores = {};
    const nombre = formulario.nombre.trim();
    const documento = formulario.documento.trim();
    const telefono = formulario.telefono.trim();
    const email = formulario.email.trim();
    const direccion = formulario.direccion.trim();
    const bienContratado = formulario.bienContratado.trim();
    const detalle = formulario.detalle.trim();
    const pedidoDeseado = formulario.pedidoDeseado.trim();

    if (!TIPOS_RECLAMO.includes(formulario.tipo)) {
      nuevos.tipo = "Selecciona si es un reclamo o una queja.";
    }

    if (nombre.length < 2) {
      nuevos.nombre = "Ingresa tu nombre completo (mínimo 2 caracteres).";
    } else if (nombre.length > 120) {
      nuevos.nombre = "El nombre no puede superar los 120 caracteres.";
    }

    if (documento.length < 6 || documento.length > 20) {
      nuevos.documento = "Ingresa tu DNI o CE (entre 6 y 20 caracteres).";
    } else if (!/^[A-Za-z0-9-]+$/.test(documento)) {
      nuevos.documento =
        "El documento solo puede contener letras, números y guiones.";
    }

    if (telefono.length < 6 || telefono.length > 30) {
      nuevos.telefono = "Ingresa un teléfono válido (entre 6 y 30 caracteres).";
    } else if (!/^[0-9+()\-\s]+$/.test(telefono)) {
      nuevos.telefono =
        "El teléfono solo puede contener números, espacios, +, - y paréntesis.";
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      nuevos.email = "Ingresa un correo electrónico válido.";
    } else if (email.length > 150) {
      nuevos.email = "El correo no puede superar los 150 caracteres.";
    }

    if (direccion.length < 5) {
      nuevos.direccion = "Ingresa una dirección completa (mínimo 5 caracteres).";
    } else if (direccion.length > 250) {
      nuevos.direccion = "La dirección no puede superar los 250 caracteres.";
    }

    if (bienContratado.length < 3) {
      nuevos.bienContratado =
        "Describe el producto o servicio (mínimo 3 caracteres).";
    } else if (bienContratado.length > 250) {
      nuevos.bienContratado =
        "La descripción no puede superar los 250 caracteres.";
    }

    if (formulario.monto.trim() !== "") {
      const monto = Number(formulario.monto);
      if (!Number.isFinite(monto) || monto < 0) {
        nuevos.monto = "Ingresa un monto válido mayor o igual a 0.";
      } else if (monto > 99999999.99) {
        nuevos.monto = "El monto no puede superar 99999999.99.";
      }
    }

    if (detalle.length < 10) {
      nuevos.detalle =
        "Cuéntanos qué ocurrió con el mayor detalle posible (mínimo 10 caracteres).";
    } else if (detalle.length > 2000) {
      nuevos.detalle = "El detalle no puede superar los 2000 caracteres.";
    }

    if (pedidoDeseado.length < 5) {
      nuevos.pedidoDeseado =
        "Indica qué solución solicitas (mínimo 5 caracteres).";
    } else if (pedidoDeseado.length > 1000) {
      nuevos.pedidoDeseado =
        "El pedido del consumidor no puede superar los 1000 caracteres.";
    }

    if (!formulario.aceptaPrivacidad) {
      nuevos.aceptaPrivacidad =
        "Debes aceptar la política de privacidad para registrar tu reclamo.";
    }

    return nuevos;
  };

  const enviar = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorGeneral("");

    const nuevosErrores = validar();
    setErrores(nuevosErrores);
    if (Object.keys(nuevosErrores).length > 0) {
      setErrorGeneral("Revisa los campos marcados e intenta nuevamente.");
      return;
    }

    setEnviando(true);

    try {
      const montoLimpio = formulario.monto.trim();
      const respuesta = await solicitarApi<{
        reclamo: Reclamo;
        numeroHoja: string;
      }>("/reclamos", {
        method: "POST",
        body: {
          tipo: formulario.tipo,
          nombre: formulario.nombre.trim(),
          documento: formulario.documento.trim().toUpperCase(),
          telefono: formulario.telefono.trim(),
          email: formulario.email.trim().toLowerCase(),
          direccion: formulario.direccion.trim(),
          bienContratado: formulario.bienContratado.trim(),
          ...(montoLimpio !== "" ? { monto: Number(montoLimpio) } : {}),
          detalle: formulario.detalle.trim(),
          pedidoDeseado: formulario.pedidoDeseado.trim(),
        },
      });

      setExito({
        numeroHoja:
          respuesta.numeroHoja ??
          formatearNumeroHojaReclamo(respuesta.reclamo.id),
        reclamo: respuesta.reclamo,
      });
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.errores.length > 0) {
          const erroresServidor: Errores = {};
          for (const item of error.errores) {
            const campo = item.campo as keyof FormularioEstado;
            if (campo in ESTADO_INICIAL) {
              erroresServidor[campo] = item.mensaje;
            }
          }
          setErrores((actuales) => ({ ...actuales, ...erroresServidor }));
          setErrorGeneral(
            Object.keys(erroresServidor).length > 0
              ? "Revisa los campos marcados e intenta nuevamente."
              : error.message
          );
        } else {
          setErrorGeneral(error.message);
        }
      } else {
        setErrorGeneral(
          "No pudimos registrar tu reclamo. Intenta nuevamente en unos minutos."
        );
      }
    } finally {
      setEnviando(false);
    }
  };

  if (exito) {
    return (
      <section
        aria-labelledby="titulo-confirmacion-reclamo"
        className="rounded-3xl border border-green-200 bg-green-50 p-6 shadow-sm sm:p-8"
      >
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-green-700">
          Registro exitoso
        </p>
        <h2
          id="titulo-confirmacion-reclamo"
          className="mt-2 text-2xl font-black tracking-tight text-principal sm:text-3xl"
        >
          Tu reclamo fue registrado
        </h2>
        <p className="mt-3 text-sm leading-7 text-texto/75 sm:text-base">
          Guarda tu número de hoja de reclamación. Lo necesitarás para dar
          seguimiento a tu solicitud.
        </p>

        <div className="mt-5 rounded-2xl border border-green-300 bg-superficie p-5">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-texto/65">
            Número de hoja de reclamación
          </p>
          <p
            role="status"
            className="mt-1 break-all text-2xl font-black tracking-tight text-principal sm:text-3xl"
          >
            {exito.numeroHoja}
          </p>
          <dl className="mt-4 grid gap-2 border-t border-borde pt-4 text-sm text-texto/75 sm:grid-cols-2">
            <div>
              <dt className="inline font-semibold text-principal">Tipo: </dt>
              <dd className="inline">
                {ETIQUETAS_TIPO_RECLAMO[exito.reclamo.tipo] ??
                  exito.reclamo.tipo}
              </dd>
            </div>
            <div>
              <dt className="inline font-semibold text-principal">Fecha: </dt>
              <dd className="inline">{formatearFecha(exito.reclamo.fecha)}</dd>
            </div>
            <div>
              <dt className="inline font-semibold text-principal">Estado: </dt>
              <dd className="inline">
                {exito.reclamo.estado === "atendido"
                  ? "Atendido"
                  : "Pendiente de atención"}
              </dd>
            </div>
          </dl>
        </div>

        <p className="mt-4 text-sm leading-7 text-texto/75">
          Nuestro equipo revisará tu caso y te responderá por los medios de
          contacto que registraste, conforme a los plazos establecidos en la
          normativa de protección al consumidor.
        </p>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => {
              setFormulario(ESTADO_INICIAL);
              setErrores({});
              setErrorGeneral("");
              setExito(null);
            }}
            className="inline-flex items-center justify-center rounded-full bg-principal px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-principal/90"
          >
            Registrar otro reclamo
          </button>
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-full border border-borde bg-superficie px-6 py-3 text-sm font-bold text-principal transition-colors hover:border-acento hover:text-acento"
          >
            Volver al inicio
          </Link>
        </div>
      </section>
    );
  }

  return (
    <form
      onSubmit={enviar}
      noValidate
      className="space-y-6 rounded-3xl border border-borde bg-superficie p-5 shadow-[var(--sombra)] sm:p-8"
    >
      <p className="text-sm leading-7 text-texto/75">
        Los campos marcados con <span aria-hidden="true">*</span> son
        obligatorios. Los datos serán tratados conforme a nuestra política de
        privacidad.
      </p>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-1.5 sm:col-span-2">
          <label
            htmlFor="reclamo-tipo"
            className="block text-sm font-bold text-principal"
          >
            Tipo de solicitud *
          </label>
          <select
            id="reclamo-tipo"
            value={formulario.tipo}
            onChange={(event) =>
              actualizar("tipo", event.target.value as TipoReclamo)
            }
            aria-invalid={Boolean(errores.tipo)}
            aria-describedby={errores.tipo ? "error-reclamo-tipo" : undefined}
            className={CLASE_INPUT}
          >
            <option value="reclamo">
              Reclamo — disconformidad con el producto o servicio
            </option>
            <option value="queja">
              Queja — malestar con la atención recibida
            </option>
          </select>
          <MensajeError id="error-reclamo-tipo" mensaje={errores.tipo} />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="reclamo-nombre"
            className="block text-sm font-bold text-principal"
          >
            Nombre completo *
          </label>
          <input
            id="reclamo-nombre"
            type="text"
            autoComplete="name"
            maxLength={120}
            value={formulario.nombre}
            onChange={(event) => actualizar("nombre", event.target.value)}
            aria-invalid={Boolean(errores.nombre)}
            aria-describedby={errores.nombre ? "error-reclamo-nombre" : undefined}
            className={CLASE_INPUT}
            placeholder="Ej. Ana Pérez"
          />
          <MensajeError id="error-reclamo-nombre" mensaje={errores.nombre} />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="reclamo-documento"
            className="block text-sm font-bold text-principal"
          >
            DNI o CE *
          </label>
          <input
            id="reclamo-documento"
            type="text"
            inputMode="text"
            autoComplete="off"
            maxLength={20}
            value={formulario.documento}
            onChange={(event) => actualizar("documento", event.target.value)}
            aria-invalid={Boolean(errores.documento)}
            aria-describedby={
              errores.documento ? "error-reclamo-documento" : undefined
            }
            className={CLASE_INPUT}
            placeholder="Ej. 12345678"
          />
          <MensajeError
            id="error-reclamo-documento"
            mensaje={errores.documento}
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="reclamo-telefono"
            className="block text-sm font-bold text-principal"
          >
            Teléfono *
          </label>
          <input
            id="reclamo-telefono"
            type="tel"
            autoComplete="tel"
            maxLength={30}
            value={formulario.telefono}
            onChange={(event) => actualizar("telefono", event.target.value)}
            aria-invalid={Boolean(errores.telefono)}
            aria-describedby={
              errores.telefono ? "error-reclamo-telefono" : undefined
            }
            className={CLASE_INPUT}
            placeholder="Ej. 999 888 777"
          />
          <MensajeError
            id="error-reclamo-telefono"
            mensaje={errores.telefono}
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="reclamo-email"
            className="block text-sm font-bold text-principal"
          >
            Correo electrónico *
          </label>
          <input
            id="reclamo-email"
            type="email"
            autoComplete="email"
            maxLength={150}
            value={formulario.email}
            onChange={(event) => actualizar("email", event.target.value)}
            aria-invalid={Boolean(errores.email)}
            aria-describedby={errores.email ? "error-reclamo-email" : undefined}
            className={CLASE_INPUT}
            placeholder="tu@email.com"
          />
          <MensajeError id="error-reclamo-email" mensaje={errores.email} />
        </div>

        <div className="space-y-1.5 sm:col-span-2">
          <label
            htmlFor="reclamo-direccion"
            className="block text-sm font-bold text-principal"
          >
            Dirección *
          </label>
          <input
            id="reclamo-direccion"
            type="text"
            autoComplete="street-address"
            maxLength={250}
            value={formulario.direccion}
            onChange={(event) => actualizar("direccion", event.target.value)}
            aria-invalid={Boolean(errores.direccion)}
            aria-describedby={
              errores.direccion ? "error-reclamo-direccion" : undefined
            }
            className={CLASE_INPUT}
            placeholder="Avenida, calle, número, distrito y ciudad"
          />
          <MensajeError
            id="error-reclamo-direccion"
            mensaje={errores.direccion}
          />
        </div>

        <div className="space-y-1.5 sm:col-span-2">
          <label
            htmlFor="reclamo-bien"
            className="block text-sm font-bold text-principal"
          >
            Bien contratado (producto o servicio) *
          </label>
          <input
            id="reclamo-bien"
            type="text"
            maxLength={250}
            value={formulario.bienContratado}
            onChange={(event) =>
              actualizar("bienContratado", event.target.value)
            }
            aria-invalid={Boolean(errores.bienContratado)}
            aria-describedby={
              errores.bienContratado ? "error-reclamo-bien" : undefined
            }
            className={CLASE_INPUT}
            placeholder="Ej. Gorra Snapback Negra, talla única"
          />
          <MensajeError
            id="error-reclamo-bien"
            mensaje={errores.bienContratado}
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="reclamo-monto"
            className="block text-sm font-bold text-principal"
          >
            Monto reclamado (opcional)
          </label>
          <input
            id="reclamo-monto"
            type="number"
            inputMode="decimal"
            min={0}
            max={99999999.99}
            step="0.01"
            value={formulario.monto}
            onChange={(event) => actualizar("monto", event.target.value)}
            aria-invalid={Boolean(errores.monto)}
            aria-describedby={errores.monto ? "error-reclamo-monto" : undefined}
            className={CLASE_INPUT}
            placeholder="Ej. 45.90"
          />
          <MensajeError id="error-reclamo-monto" mensaje={errores.monto} />
        </div>

        <div className="space-y-1.5">
          <p className="text-sm font-bold text-principal">Moneda</p>
          <p className="rounded-2xl border border-borde bg-fondo/40 px-4 py-3 text-sm text-texto/75">
            Soles peruanos (S/)
          </p>
        </div>

        <div className="space-y-1.5 sm:col-span-2">
          <label
            htmlFor="reclamo-detalle"
            className="block text-sm font-bold text-principal"
          >
            Detalle de lo ocurrido *
          </label>
          <textarea
            id="reclamo-detalle"
            rows={5}
            maxLength={2000}
            value={formulario.detalle}
            onChange={(event) => actualizar("detalle", event.target.value)}
            aria-invalid={Boolean(errores.detalle)}
            aria-describedby={
              errores.detalle ? "error-reclamo-detalle" : "ayuda-reclamo-detalle"
            }
            className={CLASE_INPUT}
            placeholder="Describe los hechos, fechas y cualquier información relevante."
          />
          <p id="ayuda-reclamo-detalle" className="text-xs text-texto/70">
            Mínimo 10 y máximo 2000 caracteres.
          </p>
          <MensajeError id="error-reclamo-detalle" mensaje={errores.detalle} />
        </div>

        <div className="space-y-1.5 sm:col-span-2">
          <label
            htmlFor="reclamo-pedido"
            className="block text-sm font-bold text-principal"
          >
            Pedido del consumidor *
          </label>
          <textarea
            id="reclamo-pedido"
            rows={3}
            maxLength={1000}
            value={formulario.pedidoDeseado}
            onChange={(event) =>
              actualizar("pedidoDeseado", event.target.value)
            }
            aria-invalid={Boolean(errores.pedidoDeseado)}
            aria-describedby={
              errores.pedidoDeseado
                ? "error-reclamo-pedido"
                : "ayuda-reclamo-pedido"
            }
            className={CLASE_INPUT}
            placeholder="Ej. Solicito el cambio por otra unidad o la devolución del importe."
          />
          <p id="ayuda-reclamo-pedido" className="text-xs text-texto/70">
            Indica qué solución esperas recibir.
          </p>
          <MensajeError
            id="error-reclamo-pedido"
            mensaje={errores.pedidoDeseado}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="flex items-start gap-3 rounded-2xl border border-borde bg-fondo/40 p-4 text-sm leading-6 text-texto/80">
          <input
            type="checkbox"
            checked={formulario.aceptaPrivacidad}
            onChange={(event) =>
              actualizar("aceptaPrivacidad", event.target.checked)
            }
            aria-invalid={Boolean(errores.aceptaPrivacidad)}
            aria-describedby={
              errores.aceptaPrivacidad
                ? "error-reclamo-privacidad"
                : undefined
            }
            className="mt-1 h-4 w-4 shrink-0 accent-[var(--acento)]"
          />
          <span>
            Acepto la{" "}
            <Link
              href="/privacidad"
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-principal underline underline-offset-4 hover:text-acento"
            >
              política de privacidad
            </Link>{" "}
            y el tratamiento de mis datos para atender este reclamo. *
          </span>
        </label>
        <MensajeError
          id="error-reclamo-privacidad"
          mensaje={errores.aceptaPrivacidad}
        />
      </div>

      {errorGeneral && (
        <p
          role="alert"
          className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700"
        >
          {errorGeneral}
        </p>
      )}

      <button
        type="submit"
        disabled={enviando}
        className="inline-flex w-full items-center justify-center rounded-full bg-principal px-6 py-3.5 text-sm font-bold text-white transition-colors hover:bg-principal/90 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
      >
        {enviando ? "Registrando reclamo..." : "Enviar al Libro de Reclamaciones"}
      </button>
    </form>
  );
}
