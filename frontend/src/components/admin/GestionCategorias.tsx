"use client";

import { useState, type FormEvent } from "react";
import { ApiError, type Categoria } from "@/lib/api";
import { solicitarApi } from "@/lib/cliente";

type Props = {
  categoriasIniciales: Categoria[];
  errorInicial?: string;
};

const CLASE_INPUT =
  "w-full rounded-2xl border border-borde bg-fondo/60 px-4 py-2.5 text-sm text-principal placeholder:text-texto/40 focus:border-acento focus:bg-superficie";

function ordenarCategorias(categorias: Categoria[]): Categoria[] {
  return [...categorias].sort((a, b) =>
    a.nombre.localeCompare(b.nombre, "es", { sensitivity: "base" })
  );
}

export default function GestionCategorias({
  categoriasIniciales,
  errorInicial = "",
}: Props) {
  const [categorias, setCategorias] = useState<Categoria[]>(
    ordenarCategorias(categoriasIniciales)
  );
  const [nombre, setNombre] = useState("");
  const [creando, setCreando] = useState(false);
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [nombreEdicion, setNombreEdicion] = useState("");
  const [guardandoEdicion, setGuardandoEdicion] = useState(false);
  const [error, setError] = useState(errorInicial);
  const [mensaje, setMensaje] = useState("");

  const crearCategoria = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setMensaje("");

    const limpio = nombre.trim();
    if (limpio.length < 2) {
      setError("El nombre debe tener al menos 2 caracteres.");
      return;
    }

    setCreando(true);
    try {
      const respuesta = await solicitarApi<{ categoria: Categoria }>(
        "/categorias",
        {
          method: "POST",
          body: { nombre: limpio },
        }
      );
      setCategorias((actuales) =>
        ordenarCategorias([...actuales, respuesta.categoria])
      );
      setNombre("");
      setMensaje(`Categoría "${respuesta.categoria.nombre}" creada.`);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "No se pudo crear la categoría."
      );
    } finally {
      setCreando(false);
    }
  };

  const iniciarEdicion = (categoria: Categoria) => {
    setEditandoId(categoria.id);
    setNombreEdicion(categoria.nombre);
    setError("");
    setMensaje("");
  };

  const cancelarEdicion = () => {
    setEditandoId(null);
    setNombreEdicion("");
  };

  const guardarEdicion = async (
    event: FormEvent<HTMLFormElement>,
    categoria: Categoria
  ) => {
    event.preventDefault();
    setError("");
    setMensaje("");

    const limpio = nombreEdicion.trim();
    if (limpio.length < 2) {
      setError("El nombre debe tener al menos 2 caracteres.");
      return;
    }

    if (limpio === categoria.nombre) {
      cancelarEdicion();
      return;
    }

    setGuardandoEdicion(true);
    try {
      const respuesta = await solicitarApi<{ categoria: Categoria }>(
        `/categorias/${categoria.id}`,
        {
          method: "PUT",
          body: { nombre: limpio },
        }
      );
      setCategorias((actuales) =>
        ordenarCategorias(
          actuales.map((item) =>
            item.id === categoria.id ? respuesta.categoria : item
          )
        )
      );
      setEditandoId(null);
      setNombreEdicion("");
      setMensaje(`Categoría actualizada a "${respuesta.categoria.nombre}".`);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "No se pudo actualizar la categoría."
      );
    } finally {
      setGuardandoEdicion(false);
    }
  };

  return (
    <div className="space-y-6">
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-acento">
          Catálogo
        </p>
        <h1 className="mt-1 text-3xl font-black tracking-tight text-principal">
          Categorías
        </h1>
      </header>

      <form
        onSubmit={crearCategoria}
        noValidate
        className="rounded-3xl border border-borde bg-superficie p-5 shadow-sm"
      >
        <h2 className="text-lg font-black text-principal">Nueva categoría</h2>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1 space-y-1.5">
            <label
              htmlFor="categoria-nombre"
              className="block text-sm font-bold text-principal"
            >
              Nombre
            </label>
            <input
              id="categoria-nombre"
              type="text"
              maxLength={80}
              value={nombre}
              onChange={(event) => setNombre(event.target.value)}
              className={CLASE_INPUT}
              placeholder="Gorras snapback"
            />
          </div>
          <button
            type="submit"
            disabled={creando}
            className="rounded-full bg-principal px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-principal/90 disabled:opacity-60"
          >
            {creando ? "Creando..." : "Crear categoría"}
          </button>
        </div>
      </form>

      {error && (
        <p
          role="alert"
          className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700"
        >
          {error}
        </p>
      )}

      {mensaje && (
        <p
          role="status"
          className="rounded-2xl border border-green-200 bg-green-50 px-4 py-3 text-sm font-semibold text-green-800"
        >
          {mensaje}
        </p>
      )}

      {categorias.length === 0 ? (
        <div className="rounded-3xl border border-borde bg-superficie p-10 text-center">
          <h2 className="text-lg font-bold text-principal">
            Aún no hay categorías
          </h2>
          <p className="mt-2 text-sm text-texto/65">
            Crea la primera categoría con el formulario de arriba.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-3xl border border-borde bg-superficie shadow-sm">
          <table className="w-full min-w-[420px] text-left text-sm">
            <thead>
              <tr className="border-b border-borde text-xs uppercase tracking-[0.12em] text-texto/55">
                <th className="px-4 py-3 font-bold">Nombre</th>
                <th className="px-4 py-3 text-right font-bold">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-borde">
              {categorias.map((categoria) => {
                const enEdicion = editandoId === categoria.id;

                return (
                  <tr key={categoria.id}>
                    <td className="px-4 py-3">
                      {enEdicion ? (
                        <form
                          onSubmit={(event) =>
                            void guardarEdicion(event, categoria)
                          }
                          noValidate
                          className="flex flex-col gap-2 sm:flex-row sm:items-center"
                        >
                          <label
                            htmlFor={`categoria-edicion-${categoria.id}`}
                            className="sr-only"
                          >
                            Nuevo nombre de {categoria.nombre}
                          </label>
                          <input
                            id={`categoria-edicion-${categoria.id}`}
                            type="text"
                            maxLength={80}
                            value={nombreEdicion}
                            onChange={(event) =>
                              setNombreEdicion(event.target.value)
                            }
                            className={CLASE_INPUT}
                            autoFocus
                          />
                          <div className="flex gap-2">
                            <button
                              type="submit"
                              disabled={guardandoEdicion}
                              className="rounded-full bg-principal px-3 py-2 text-xs font-bold text-white transition-colors hover:bg-principal/90 disabled:opacity-60"
                            >
                              {guardandoEdicion ? "..." : "Guardar"}
                            </button>
                            <button
                              type="button"
                              onClick={cancelarEdicion}
                              disabled={guardandoEdicion}
                              className="rounded-full border border-borde px-3 py-2 text-xs font-bold text-texto/70 transition-colors hover:border-acento hover:text-acento disabled:opacity-60"
                            >
                              Cancelar
                            </button>
                          </div>
                        </form>
                      ) : (
                        <span className="font-bold text-principal">
                          {categoria.nombre}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {!enEdicion && (
                        <button
                          type="button"
                          onClick={() => iniciarEdicion(categoria)}
                          className="rounded-full border border-borde px-3 py-1.5 text-xs font-bold text-principal transition-colors hover:border-acento hover:text-acento"
                        >
                          Editar
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
