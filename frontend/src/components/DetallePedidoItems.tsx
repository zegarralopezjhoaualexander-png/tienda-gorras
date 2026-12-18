import {
  aCentimos,
  centimosAPrecio,
  formatearPrecio,
  type DetallePedido,
} from "@/lib/api";

export default function DetallePedidoItems({
  detalles,
}: {
  detalles: DetallePedido[];
}) {
  return (
    <ul className="divide-y divide-borde">
      {detalles.map((detalle) => {
        const totalLinea = centimosAPrecio(
          aCentimos(detalle.precio) * detalle.cantidad
        );
        const talla = detalle.variante?.talla
          ? ` · Talla ${detalle.variante.talla}`
          : "";

        return (
          <li
            key={detalle.id}
            className="flex flex-col gap-1 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <p className="text-sm font-bold text-principal">
                {detalle.producto?.nombre ?? `Producto #${detalle.productoId}`}
              </p>
              <p className="text-xs text-texto/60">
                {detalle.variante
                  ? `${detalle.variante.color}${talla}`
                  : `Variante #${detalle.varianteId}`}{" "}
                · {detalle.cantidad} x {formatearPrecio(detalle.precio)}
              </p>
            </div>
            <p className="text-sm font-bold text-principal">
              {formatearPrecio(totalLinea)}
            </p>
          </li>
        );
      })}
    </ul>
  );
}
