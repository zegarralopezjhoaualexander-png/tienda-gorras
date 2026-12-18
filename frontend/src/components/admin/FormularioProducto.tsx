"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import ProductImage from "@/components/ProductImage";
import {
  ApiError,
  formatearPrecio,
  type Categoria,
  type FirmaCloudinary,
  type Producto,
  type Variante,
} from "@/lib/api";
import { solicitarApi } from "@/lib/cliente";

type Props = {
  producto: Producto | null;
  categorias: Categoria[];
  onCambio: (producto: Producto) => void;
  onCerrar: () => void;
};

const CLASE_INPUT =
  "w-full rounded-2xl border border-borde bg-fondo/60 px-4 py-2.5 text-sm text-principal placeholder:text-texto/40 focus:border-acento focus:bg-superficie";

function FilaVariante({
  variante,
  onActualizada,
  onEliminada,
}: {
  variante: Variante;
  onActualizada: (variante: Variante) => void;
  onEliminada: (id: number) => void;
}) {
  const [color, setColor] = useState(variante.color);
  const [talla, setTalla] = useState(variante.talla ?? "");
  const [stock, setStock] = useState(String(variante.stock));
  const [guardando, setGuardando] = useState(false);
  const [eliminando, setEliminando] = useState(false);
  const [error, setError] = useState("");

  const guardar = async () => {
    setError("");
    const stockNumero = Number.parseInt(stock, 10);

    if (color.trim().length < 1) {
      setError("El color es obligatorio.");
      return;
    }

    if (!Number.isInteger(stockNumero) || stockNumero < 0) {
      setError("El stock debe ser un entero mayor o igual a 0.");
      return;
    }

    setGuardando(true);
    try {
      const respuesta = await solicitarApi<{ variante: Variante }>(
        `/variantes/${variante.id}`,
        {
          method: "PATCH",
          body: {
            color: color.trim(),
            talla: talla.trim() || null,
            stock: stockNumero,
          },
        }
      );
      onActualizada(respuesta.variante);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "No se pudo actualizar la variante."
      );
    } finally {
      setGuardando(false);
    }
  };

  const eliminar = async () => {
    setError("");
    setEliminando(true);
    try {
      await solicitarApi<{ message: string }>(`/variantes/${variante.id}`, {
        method: "DELETE",
      });
      onEliminada(variante.id);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "No se pudo eliminar la variante."
      );
    } finally {
      setEliminando(false);
    }
  };

  return (
    <li className="rounded-2xl border border-borde bg-fondo/40 p-3">
      <div className="grid gap-2 sm:grid-cols-[1.2fr_0.8fr_0.7fr_auto] sm:items-center">
        <div>
          <label className="sr-only" htmlFor={`color-${variante.id}`}>
            Color
          </label>
          <input
            id={`color-${variante.id}`}
            type="text"
            value={color}
            onChange={(event) => setColor(event.target.value)}
            className={CLASE_INPUT}
            placeholder="Color"
          />
        </div>
        <div>
          <label className="sr-only" htmlFor={`talla-${variante.id}`}>
            Talla
          </label>
          <input
            id={`talla-${variante.id}`}
            type="text"
            value={talla}
            onChange={(event) => setTalla(event.target.value)}
            className={CLASE_INPUT}
            placeholder="Talla (opcional)"
          />
        </div>
        <div>
          <label className="sr-only" htmlFor={`stock-${variante.id}`}>
            Stock
          </label>
          <input
            id={`stock-${variante.id}`}
            type="number"
            min={0}
            value={stock}
            onChange={(event) => setStock(event.target.value)}
            className={CLASE_INPUT}
          />
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void guardar()}
            disabled={guardando || eliminando}
            className="rounded-full bg-principal px-3 py-2 text-xs font-bold text-white transition-colors hover:bg-principal/90 disabled:opacity-60"
          >
            {guardando ? "..." : "Guardar"}
          </button>
          <button
            type="button"
            onClick={() => void eliminar()}
            disabled={guardando || eliminando}
            className="rounded-full border border-red-200 px-3 py-2 text-xs font-bold text-red-600 transition-colors hover:bg-red-50 disabled:opacity-60"
          >
            {eliminando ? "..." : "Eliminar"}
          </button>
        </div>
      </div>
      {error && (
        <p role="alert" className="mt-2 text-xs font-semibold text-red-600">
          {error}
        </p>
      )}
    </li>
  );
}

export default function FormularioProducto({
  producto,
  categorias,
  onCambio,
  onCerrar,
}: Props) {
  const [actual, setActual] = useState<Producto | null>(producto);
  const [nombre, setNombre] = useState(producto?.nombre ?? "");
  const [descripcion, setDescripcion] = useState(producto?.descripcion ?? "");
  const [precio, setPrecio] = useState(
    producto ? String(producto.precio) : ""
  );
  const [categoriaId, setCategoriaId] = useState(
    producto?.categoriaId ? String(producto.categoriaId) : ""
  );
  const [activo, setActivo] = useState(producto?.activo ?? true);
  const [imagen, setImagen] = useState(producto?.imagen ?? "");
  const [guardando, setGuardando] = useState(false);
  const [subiendo, setSubiendo] = useState(false);
  const [error, setError] = useState("");
  const [errorImagen, setErrorImagen] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [nuevoColor, setNuevoColor] = useState("");
  const [nuevaTalla, setNuevaTalla] = useState("");
  const [nuevoStock, setNuevoStock] = useState("0");
  const [errorVariante, setErrorVariante] = useState("");
  const [agregandoVariante, setAgregandoVariante] = useState(false);

  const guardarProducto = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setMensaje("");

    if (nombre.trim().length < 1) {
      setError("El nombre del producto es obligatorio.");
      return;
    }

    const precioNumero = Number(precio);
    if (!Number.isFinite(precioNumero) || precioNumero <= 0) {
      setError("Ingresa un precio válido mayor a 0.");
      return;
    }

    const payload = {
      nombre: nombre.trim(),
      descripcion: descripcion.trim() || null,
      precio: precioNumero,
      imagen: imagen.trim() || null,
      categoriaId: categoriaId ? Number(categoriaId) : null,
      activo,
    };

    setGuardando(true);
    try {
      const respuesta = actual
        ? await solicitarApi<{ producto: Producto }>(
            `/productos/${actual.id}`,
            { method: "PUT", body: payload }
          )
        : await solicitarApi<{ producto: Producto }>("/productos", {
            method: "POST",
            body: payload,
          });

      setActual(respuesta.producto);
      onCambio(respuesta.producto);
      setMensaje(
        actual
          ? "Cambios del producto guardados."
          : "Producto creado. Ahora puedes agregar sus variantes."
      );
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "No se pudo guardar el producto."
      );
    } finally {
      setGuardando(false);
    }
  };

  const subirImagen = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const archivo = input.files?.[0];
    setErrorImagen("");

    if (!archivo) {
      return;
    }

    if (!archivo.type.startsWith("image/")) {
      setErrorImagen("Selecciona un archivo de imagen válido.");
      input.value = "";
      return;
    }

    if (archivo.size > 5 * 1024 * 1024) {
      setErrorImagen("La imagen no puede superar los 5 MB.");
      input.value = "";
      return;
    }

    setSubiendo(true);
    try {
      const firmaResponse = await fetch("/api/uploads/firma", {
        method: "POST",
      });
      const firmaBody = (await firmaResponse.json().catch(() => null)) as
        | (FirmaCloudinary & { error?: string })
        | null;

      if (!firmaResponse.ok || !firmaBody?.signature) {
        throw new Error(
          firmaBody?.error ??
            "No se pudo obtener la firma para subir la imagen."
        );
      }

      const formData = new FormData();
      formData.append("file", archivo);
      formData.append("api_key", firmaBody.apiKey);
      formData.append("timestamp", String(firmaBody.timestamp));
      formData.append("signature", firmaBody.signature);
      formData.append("folder", firmaBody.folder);

      const uploadResponse = await fetch(
        `https://api.cloudinary.com/v1_1/${firmaBody.cloudName}/image/upload`,
        { method: "POST", body: formData }
      );
      const uploadBody = (await uploadResponse.json().catch(() => null)) as {
        secure_url?: string;
        error?: { message?: string };
      } | null;

      if (!uploadResponse.ok || !uploadBody?.secure_url) {
        throw new Error(
          uploadBody?.error?.message ??
            "Cloudinary no pudo recibir la imagen."
        );
      }

      setImagen(uploadBody.secure_url);
    } catch (err) {
      setErrorImagen(
        err instanceof Error
          ? err.message
          : "No se pudo subir la imagen. Intenta nuevamente."
      );
    } finally {
      setSubiendo(false);
      input.value = "";
    }
  };

  const actualizarVariante = (varianteActualizada: Variante) => {
    if (!actual) {
      return;
    }

    const actualizado: Producto = {
      ...actual,
      variantes: actual.variantes.map((variante) =>
        variante.id === varianteActualizada.id
          ? varianteActualizada
          : variante
      ),
    };
    setActual(actualizado);
    onCambio(actualizado);
  };

  const eliminarVariante = (id: number) => {
    if (!actual) {
      return;
    }

    const actualizado: Producto = {
      ...actual,
      variantes: actual.variantes.filter((variante) => variante.id !== id),
    };
    setActual(actualizado);
    onCambio(actualizado);
  };

  const agregarVariante = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!actual) {
      return;
    }

    setErrorVariante("");
    const stockNumero = Number.parseInt(nuevoStock, 10);

    if (nuevoColor.trim().length < 1) {
      setErrorVariante("El color es obligatorio.");
      return;
    }

    if (!Number.isInteger(stockNumero) || stockNumero < 0) {
      setErrorVariante("El stock debe ser un entero mayor o igual a 0.");
      return;
    }

    setAgregandoVariante(true);
    try {
      const respuesta = await solicitarApi<{ variante: Variante }>(
        `/productos/${actual.id}/variantes`,
        {
          method: "POST",
          body: {
            color: nuevoColor.trim(),
            talla: nuevaTalla.trim() || null,
            stock: stockNumero,
          },
        }
      );
      const actualizado: Producto = {
        ...actual,
        variantes: [...actual.variantes, respuesta.variante],
      };
      setActual(actualizado);
      onCambio(actualizado);
      setNuevoColor("");
      setNuevaTalla("");
      setNuevoStock("0");
    } catch (err) {
      setErrorVariante(
        err instanceof ApiError
          ? err.message
          : "No se pudo agregar la variante."
      );
    } finally {
      setAgregandoVariante(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-formulario-producto"
      className="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto bg-principal/50 p-4 backdrop-blur-sm"
    >
      <div className="my-6 w-full max-w-3xl rounded-3xl border border-borde bg-superficie p-5 shadow-2xl sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-acento">
              {actual ? `Producto #${actual.id}` : "Nuevo producto"}
            </p>
            <h2
              id="titulo-formulario-producto"
              className="mt-1 text-2xl font-black text-principal"
            >
              {actual ? "Editar producto" : "Crear producto"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onCerrar}
            className="rounded-full border border-borde px-3 py-1.5 text-sm font-bold text-texto/70 transition-colors hover:border-acento hover:text-acento"
          >
            Cerrar
          </button>
        </div>

        <form onSubmit={guardarProducto} noValidate className="mt-6 space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <label
                htmlFor="producto-nombre"
                className="block text-sm font-bold text-principal"
              >
                Nombre
              </label>
              <input
                id="producto-nombre"
                type="text"
                value={nombre}
                onChange={(event) => setNombre(event.target.value)}
                className={CLASE_INPUT}
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label
                htmlFor="producto-descripcion"
                className="block text-sm font-bold text-principal"
              >
                Descripción
              </label>
              <textarea
                id="producto-descripcion"
                rows={3}
                maxLength={2000}
                value={descripcion}
                onChange={(event) => setDescripcion(event.target.value)}
                className={CLASE_INPUT}
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="producto-precio"
                className="block text-sm font-bold text-principal"
              >
                Precio
              </label>
              <input
                id="producto-precio"
                type="number"
                min={0.01}
                step="0.01"
                value={precio}
                onChange={(event) => setPrecio(event.target.value)}
                className={CLASE_INPUT}
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="producto-categoria"
                className="block text-sm font-bold text-principal"
              >
                Categoría
              </label>
              <select
                id="producto-categoria"
                value={categoriaId}
                onChange={(event) => setCategoriaId(event.target.value)}
                className={CLASE_INPUT}
              >
                <option value="">Sin categoría</option>
                {categorias.map((categoria) => (
                  <option key={categoria.id} value={categoria.id}>
                    {categoria.nombre}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label
                htmlFor="producto-imagen"
                className="block text-sm font-bold text-principal"
              >
                Imagen (URL)
              </label>
              <input
                id="producto-imagen"
                type="url"
                value={imagen}
                onChange={(event) => setImagen(event.target.value)}
                className={CLASE_INPUT}
                placeholder="https://res.cloudinary.com/..."
              />
              <div className="flex flex-col gap-2 pt-1 sm:flex-row sm:items-center">
                <label className="inline-flex cursor-pointer items-center justify-center rounded-full border border-principal px-4 py-2 text-xs font-bold text-principal transition-colors hover:border-acento hover:text-acento">
                  {subiendo ? "Subiendo imagen..." : "Subir foto a Cloudinary"}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(event) => void subirImagen(event)}
                    disabled={subiendo}
                    className="sr-only"
                  />
                </label>
                <span className="text-xs text-texto/55">
                  Máximo 5 MB. La imagen se sube directo a Cloudinary.
                </span>
              </div>
              {errorImagen && (
                <p role="alert" className="text-sm font-semibold text-red-600">
                  {errorImagen}
                </p>
              )}
              {imagen.trim() && (
                <div className="relative mt-2 aspect-video w-full max-w-sm overflow-hidden rounded-2xl border border-borde bg-fondo">
                  <ProductImage
                    src={imagen.trim()}
                    alt="Vista previa de la imagen del producto"
                    sizes="(max-width: 640px) 100vw, 384px"
                  />
                </div>
              )}
            </div>

            <label className="flex items-center gap-3 rounded-2xl border border-borde bg-fondo/50 px-4 py-3 text-sm font-bold text-principal sm:col-span-2">
              <input
                type="checkbox"
                checked={activo}
                onChange={(event) => setActivo(event.target.checked)}
                className="h-4 w-4 accent-[var(--acento)]"
              />
              Producto activo (visible en la tienda)
            </label>
          </div>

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

          <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
            <button
              type="submit"
              disabled={guardando}
              className="inline-flex items-center justify-center rounded-full bg-principal px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-principal/90 disabled:opacity-60"
            >
              {guardando
                ? "Guardando..."
                : actual
                  ? "Guardar cambios"
                  : "Crear producto"}
            </button>
          </div>
        </form>

        {actual && (
          <section className="mt-8 border-t border-borde pt-6">
            <h3 className="text-lg font-black text-principal">Variantes</h3>
            <p className="mt-1 text-sm text-texto/60">
              Gestiona color, talla y stock. Precio actual:{" "}
              {formatearPrecio(actual.precio)}.
            </p>

            {actual.variantes.length === 0 ? (
              <p className="mt-4 rounded-2xl border border-borde bg-fondo/50 p-4 text-sm text-texto/65">
                Este producto aún no tiene variantes.
              </p>
            ) : (
              <ul className="mt-4 space-y-3">
                {actual.variantes.map((variante) => (
                  <FilaVariante
                    key={variante.id}
                    variante={variante}
                    onActualizada={actualizarVariante}
                    onEliminada={eliminarVariante}
                  />
                ))}
              </ul>
            )}

            <form
              onSubmit={agregarVariante}
              noValidate
              className="mt-5 rounded-2xl border border-dashed border-borde p-4"
            >
              <p className="text-sm font-bold text-principal">
                Agregar variante
              </p>
              <div className="mt-3 grid gap-2 sm:grid-cols-[1.2fr_0.8fr_0.7fr_auto] sm:items-center">
                <div>
                  <label className="sr-only" htmlFor="nueva-variante-color">
                    Color
                  </label>
                  <input
                    id="nueva-variante-color"
                    type="text"
                    value={nuevoColor}
                    onChange={(event) => setNuevoColor(event.target.value)}
                    className={CLASE_INPUT}
                    placeholder="Color"
                  />
                </div>
                <div>
                  <label className="sr-only" htmlFor="nueva-variante-talla">
                    Talla
                  </label>
                  <input
                    id="nueva-variante-talla"
                    type="text"
                    value={nuevaTalla}
                    onChange={(event) => setNuevaTalla(event.target.value)}
                    className={CLASE_INPUT}
                    placeholder="Talla (opcional)"
                  />
                </div>
                <div>
                  <label className="sr-only" htmlFor="nueva-variante-stock">
                    Stock
                  </label>
                  <input
                    id="nueva-variante-stock"
                    type="number"
                    min={0}
                    value={nuevoStock}
                    onChange={(event) => setNuevoStock(event.target.value)}
                    className={CLASE_INPUT}
                  />
                </div>
                <button
                  type="submit"
                  disabled={agregandoVariante}
                  className="rounded-full bg-principal px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-principal/90 disabled:opacity-60"
                >
                  {agregandoVariante ? "Agregando..." : "Agregar"}
                </button>
              </div>
              {errorVariante && (
                <p
                  role="alert"
                  className="mt-2 text-sm font-semibold text-red-600"
                >
                  {errorVariante}
                </p>
              )}
            </form>
          </section>
        )}
      </div>
    </div>
  );
}
