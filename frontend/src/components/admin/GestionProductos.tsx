"use client";

import { useState, type FormEvent } from "react";
import ProductImage from "@/components/ProductImage";
import FormularioProducto from "@/components/admin/FormularioProducto";
import {
  ApiError,
  formatearPrecio,
  type Categoria,
  type Producto,
  type ProductosResponse,
} from "@/lib/api";
import { solicitarApi } from "@/lib/cliente";

type Props = {
  productosIniciales: Producto[];
  categorias: Categoria[];
  errorInicial?: string;
};

export default function GestionProductos({
  productosIniciales,
  categorias,
  errorInicial = "",
}: Props) {
  const [productos, setProductos] = useState<Producto[]>(productosIniciales);
  const [busqueda, setBusqueda] = useState("");
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState(errorInicial);
  const [mensaje, setMensaje] = useState("");
  const [formularioAbierto, setFormularioAbierto] = useState(false);
  const [productoEditando, setProductoEditando] = useState<Producto | null>(
    null
  );
  const [ocupadoId, setOcupadoId] = useState<number | null>(null);

  const cargarProductos = async (nombre: string) => {
    setCargando(true);
    setError("");
    setMensaje("");

    try {
      const params = new URLSearchParams();
      params.set("page", "1");
      params.set("limit", "50");
      params.set("incluirInactivos", "true");
      if (nombre.trim()) {
        params.set("nombre", nombre.trim());
      }

      const respuesta = await solicitarApi<ProductosResponse>(
        `/productos?${params.toString()}`
      );
      setProductos(respuesta.data);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "No pudieron cargarse los productos."
      );
    } finally {
      setCargando(false);
    }
  };

  const buscar = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void cargarProductos(busqueda);
  };

  const actualizarEnLista = (producto: Producto) => {
    setProductos((actuales) => {
      const existe = actuales.some((item) => item.id === producto.id);
      if (existe) {
        return actuales.map((item) =>
          item.id === producto.id ? producto : item
        );
      }
      return [producto, ...actuales];
    });
  };

  const cambiarEstado = async (producto: Producto) => {
    setOcupadoId(producto.id);
    setError("");
    setMensaje("");

    try {
      const respuesta = await solicitarApi<{ producto: Producto }>(
        `/productos/${producto.id}`,
        {
          method: "PUT",
          body: { activo: !producto.activo },
        }
      );
      actualizarEnLista(respuesta.producto);
      setMensaje(
        respuesta.producto.activo
          ? "Producto activado."
          : "Producto desactivado."
      );
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "No se pudo cambiar el estado del producto."
      );
    } finally {
      setOcupadoId(null);
    }
  };

  const abrirNuevo = () => {
    setProductoEditando(null);
    setFormularioAbierto(true);
  };

  const abrirEdicion = (producto: Producto) => {
    setProductoEditando(producto);
    setFormularioAbierto(true);
  };

  const cerrarFormulario = () => {
    setFormularioAbierto(false);
    setProductoEditando(null);
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-acento">
            Catálogo
          </p>
          <h1 className="mt-1 text-3xl font-black tracking-tight text-principal">
            Productos
          </h1>
        </div>
        <button
          type="button"
          onClick={abrirNuevo}
          className="inline-flex items-center justify-center rounded-full bg-principal px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-principal/90"
        >
          + Nuevo producto
        </button>
      </header>

      <form
        onSubmit={buscar}
        role="search"
        className="flex flex-col gap-2 rounded-3xl border border-borde bg-superficie p-4 shadow-sm sm:flex-row"
      >
        <label htmlFor="admin-buscar-producto" className="sr-only">
          Buscar producto por nombre
        </label>
        <input
          id="admin-buscar-producto"
          type="search"
          value={busqueda}
          onChange={(event) => setBusqueda(event.target.value)}
          placeholder="Buscar por nombre..."
          className="min-w-0 flex-1 rounded-full border border-borde bg-fondo/60 px-4 py-2.5 text-sm text-principal placeholder:text-texto/40 focus:border-acento focus:bg-superficie"
        />
        <button
          type="submit"
          disabled={cargando}
          className="rounded-full bg-principal px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-principal/90 disabled:opacity-60"
        >
          {cargando ? "Buscando..." : "Buscar"}
        </button>
        {busqueda && (
          <button
            type="button"
            onClick={() => {
              setBusqueda("");
              void cargarProductos("");
            }}
            className="rounded-full border border-borde px-5 py-2.5 text-sm font-semibold text-texto/70 transition-colors hover:border-acento hover:text-acento"
          >
            Limpiar
          </button>
        )}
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

      {productos.length === 0 ? (
        <div className="rounded-3xl border border-borde bg-superficie p-10 text-center">
          <h2 className="text-lg font-bold text-principal">
            No hay productos para mostrar
          </h2>
          <p className="mt-2 text-sm text-texto/65">
            Crea un nuevo producto o cambia el término de búsqueda.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-3xl border border-borde bg-superficie shadow-sm">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead>
              <tr className="border-b border-borde text-xs uppercase tracking-[0.12em] text-texto/55">
                <th className="px-4 py-3 font-bold">Producto</th>
                <th className="px-4 py-3 font-bold">Categoría</th>
                <th className="px-4 py-3 font-bold">Precio</th>
                <th className="px-4 py-3 font-bold">Variantes</th>
                <th className="px-4 py-3 font-bold">Estado</th>
                <th className="px-4 py-3 text-right font-bold">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-borde">
              {productos.map((producto) => (
                <tr key={producto.id}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <span className="relative block h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-borde bg-fondo">
                        <ProductImage
                          src={producto.imagen}
                          alt={producto.nombre}
                          sizes="48px"
                        />
                      </span>
                      <span className="font-bold text-principal">
                        {producto.nombre}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-texto/70">
                    {producto.categoria?.nombre ?? "Sin categoría"}
                  </td>
                  <td className="px-4 py-3 font-semibold text-principal">
                    {formatearPrecio(producto.precio)}
                  </td>
                  <td className="px-4 py-3 text-texto/70">
                    {producto.variantes.length}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex rounded-full border px-3 py-1 text-xs font-bold ${
                        producto.activo
                          ? "border-green-200 bg-green-50 text-green-800"
                          : "border-borde bg-fondo text-texto/60"
                      }`}
                    >
                      {producto.activo ? "Activo" : "Inactivo"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => abrirEdicion(producto)}
                        className="rounded-full border border-borde px-3 py-1.5 text-xs font-bold text-principal transition-colors hover:border-acento hover:text-acento"
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => void cambiarEstado(producto)}
                        disabled={ocupadoId === producto.id}
                        className={`rounded-full border px-3 py-1.5 text-xs font-bold transition-colors disabled:opacity-60 ${
                          producto.activo
                            ? "border-red-200 text-red-600 hover:bg-red-50"
                            : "border-green-200 text-green-700 hover:bg-green-50"
                        }`}
                      >
                        {ocupadoId === producto.id
                          ? "..."
                          : producto.activo
                            ? "Desactivar"
                            : "Activar"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {formularioAbierto && (
        <FormularioProducto
          key={productoEditando?.id ?? "nuevo"}
          producto={productoEditando}
          categorias={categorias}
          onCambio={actualizarEnLista}
          onCerrar={cerrarFormulario}
        />
      )}
    </div>
  );
}
