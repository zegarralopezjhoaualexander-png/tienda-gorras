import { ETIQUETAS_ESTADO, type EstadoPedido } from "@/lib/api";

const ESTILOS: Record<EstadoPedido, string> = {
  pendiente: "border-amber-200 bg-amber-50 text-amber-800",
  pagado: "border-sky-200 bg-sky-50 text-sky-800",
  enviado: "border-indigo-200 bg-indigo-50 text-indigo-800",
  entregado: "border-green-200 bg-green-50 text-green-800",
  cancelado: "border-red-200 bg-red-50 text-red-700",
};

export default function EstadoPedidoBadge({
  estado,
}: {
  estado: EstadoPedido;
}) {
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full border px-3 py-1 text-xs font-bold ${ESTILOS[estado]}`}
    >
      {ETIQUETAS_ESTADO[estado]}
    </span>
  );
}
