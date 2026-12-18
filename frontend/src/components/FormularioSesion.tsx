"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCarrito } from "@/components/CartProvider";

type Modo = "login" | "registro";

type Errores = {
  nombre?: string;
  email?: string;
  password?: string;
  confirmarPassword?: string;
};

const CLASE_INPUT =
  "w-full rounded-2xl border border-borde bg-fondo/60 px-4 py-3 text-sm text-principal placeholder:text-texto/40 focus:border-acento focus:bg-superficie";

function emailValido(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export default function FormularioSesion({
  modo,
  next,
}: {
  modo: Modo;
  next: string;
}) {
  const router = useRouter();
  const { vaciar } = useCarrito();
  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmarPassword, setConfirmarPassword] = useState("");
  const [errores, setErrores] = useState<Errores>({});
  const [errorGeneral, setErrorGeneral] = useState("");
  const [cargando, setCargando] = useState(false);

  const esRegistro = modo === "registro";

  const validar = (): Errores => {
    const nuevos: Errores = {};

    if (esRegistro && nombre.trim().length < 2) {
      nuevos.nombre = "Ingresa tu nombre completo (mínimo 2 caracteres).";
    }

    if (!emailValido(email.trim())) {
      nuevos.email = "Ingresa un email válido.";
    }

    if (!password) {
      nuevos.password = "Ingresa tu contraseña.";
    } else if (esRegistro) {
      if (password.length < 8) {
        nuevos.password = "La contraseña debe tener al menos 8 caracteres.";
      } else if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
        nuevos.password = "La contraseña debe incluir letras y números.";
      }
    }

    if (esRegistro && confirmarPassword !== password) {
      nuevos.confirmarPassword = "Las contraseñas no coinciden.";
    }

    return nuevos;
  };

  const enviar = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorGeneral("");

    const nuevosErrores = validar();
    setErrores(nuevosErrores);
    if (Object.keys(nuevosErrores).length > 0) {
      return;
    }

    setCargando(true);

    try {
      const response = await fetch(`/api/sesion/${modo}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          esRegistro
            ? {
                nombre: nombre.trim(),
                email: email.trim(),
                password,
              }
            : {
                email: email.trim(),
                password,
              }
        ),
      });

      const body = (await response.json().catch(() => null)) as {
        error?: string;
      } | null;

      if (!response.ok) {
        setErrorGeneral(body?.error ?? "No se pudo completar la solicitud.");
        return;
      }

      if (esRegistro) {
        vaciar();
      }

      router.push(next);
      router.refresh();
    } catch {
      setErrorGeneral(
        "No pudimos conectar con la tienda. Intenta nuevamente en unos minutos."
      );
    } finally {
      setCargando(false);
    }
  };

  const enlaceOtroModo = esRegistro
    ? `/login${next !== "/" ? `?next=${encodeURIComponent(next)}` : ""}`
    : `/registro${next !== "/" ? `?next=${encodeURIComponent(next)}` : ""}`;

  return (
    <form onSubmit={enviar} noValidate className="space-y-5">
      {esRegistro && (
        <div className="space-y-2">
          <label
            htmlFor="nombre"
            className="block text-sm font-bold text-principal"
          >
            Nombre completo
          </label>
          <input
            id="nombre"
            type="text"
            autoComplete="name"
            value={nombre}
            onChange={(event) => setNombre(event.target.value)}
            aria-invalid={Boolean(errores.nombre)}
            aria-describedby={errores.nombre ? "error-nombre" : undefined}
            className={CLASE_INPUT}
            placeholder="Ej. Ana Pérez"
          />
          {errores.nombre && (
            <p id="error-nombre" className="text-sm font-semibold text-red-600">
              {errores.nombre}
            </p>
          )}
        </div>
      )}

      <div className="space-y-2">
        <label
          htmlFor="email"
          className="block text-sm font-bold text-principal"
        >
          Email
        </label>
        <input
          id="email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          aria-invalid={Boolean(errores.email)}
          aria-describedby={errores.email ? "error-email" : undefined}
          className={CLASE_INPUT}
          placeholder="tu@email.com"
        />
        {errores.email && (
          <p id="error-email" className="text-sm font-semibold text-red-600">
            {errores.email}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <label
          htmlFor="password"
          className="block text-sm font-bold text-principal"
        >
          Contraseña
        </label>
        <input
          id="password"
          type="password"
          autoComplete={esRegistro ? "new-password" : "current-password"}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          aria-invalid={Boolean(errores.password)}
          aria-describedby={
            errores.password ? "error-password" : undefined
          }
          className={CLASE_INPUT}
          placeholder={esRegistro ? "Mínimo 8 caracteres" : "Tu contraseña"}
        />
        {errores.password && (
          <p id="error-password" className="text-sm font-semibold text-red-600">
            {errores.password}
          </p>
        )}
      </div>

      {esRegistro && (
        <div className="space-y-2">
          <label
            htmlFor="confirmar-password"
            className="block text-sm font-bold text-principal"
          >
            Confirmar contraseña
          </label>
          <input
            id="confirmar-password"
            type="password"
            autoComplete="new-password"
            value={confirmarPassword}
            onChange={(event) => setConfirmarPassword(event.target.value)}
            aria-invalid={Boolean(errores.confirmarPassword)}
            aria-describedby={
              errores.confirmarPassword
                ? "error-confirmar-password"
                : undefined
            }
            className={CLASE_INPUT}
            placeholder="Repite tu contraseña"
          />
          {errores.confirmarPassword && (
            <p
              id="error-confirmar-password"
              className="text-sm font-semibold text-red-600"
            >
              {errores.confirmarPassword}
            </p>
          )}
        </div>
      )}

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
        disabled={cargando}
        className="inline-flex w-full items-center justify-center rounded-full bg-principal px-6 py-3.5 text-sm font-bold text-white transition-colors hover:bg-principal/90 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {cargando
          ? esRegistro
            ? "Creando cuenta..."
            : "Ingresando..."
          : esRegistro
            ? "Crear cuenta"
            : "Ingresar"}
      </button>

      <p className="text-center text-sm text-texto/65">
        {esRegistro ? "¿Ya tienes una cuenta?" : "¿Aún no tienes cuenta?"}{" "}
        <Link
          href={enlaceOtroModo}
          className="font-bold text-principal transition-colors hover:text-acento"
        >
          {esRegistro ? "Ingresa aquí" : "Regístrate"}
        </Link>
      </p>
    </form>
  );
}
