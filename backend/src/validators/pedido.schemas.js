import { z } from "zod";

export const ESTADOS_PEDIDO = [
  "pendiente",
  "pagado",
  "enviado",
  "entregado",
  "cancelado",
];

const enteroPositivo = (campo) =>
  z.coerce
    .number({ error: `${campo} debe ser un entero positivo` })
    .int(`${campo} debe ser un entero positivo`)
    .positive(`${campo} debe ser un entero positivo`);

export const METODOS_PAGO = [
  "yape",
  "plin",
  "transferencia",
  "contra_entrega",
];

const itemsSchema = z
  .array(
    z.object({
      varianteId: enteroPositivo("varianteId"),
      cantidad: z.coerce
        .number({ error: "La cantidad debe ser un entero" })
        .int("La cantidad debe ser un entero")
        .min(1, "La cantidad debe ser al menos 1")
        .max(20, "La cantidad no puede superar 20"),
    }),
    { error: "items debe ser un arreglo" }
  )
  .min(1, "El pedido debe incluir al menos un item")
  .max(30, "El pedido no puede incluir más de 30 items");

const envioSchema = z.object({
  nombre: z
    .string({ error: "El nombre de contacto es obligatorio" })
    .trim()
    .min(2, "El nombre debe tener al menos 2 caracteres")
    .max(120, "El nombre no puede superar los 120 caracteres"),
  telefono: z
    .string({ error: "El teléfono es obligatorio" })
    .trim()
    .min(6, "El teléfono debe tener al menos 6 caracteres")
    .max(30, "El teléfono no puede superar los 30 caracteres"),
  direccion: z
    .string({ error: "La dirección es obligatoria" })
    .trim()
    .min(5, "La dirección debe tener al menos 5 caracteres")
    .max(250, "La dirección no puede superar los 250 caracteres"),
  ciudad: z
    .string({ error: "La ciudad es obligatoria" })
    .trim()
    .min(2, "La ciudad debe tener al menos 2 caracteres")
    .max(120, "La ciudad no puede superar los 120 caracteres"),
  notas: z.preprocess(
    (valor) => (valor === null || valor === "" ? undefined : valor),
    z
      .string({ error: "Las notas deben ser texto" })
      .trim()
      .max(500, "Las notas no pueden superar los 500 caracteres")
      .optional()
  ),
});

export const crearPedidoSchema = z.object({
  items: itemsSchema,
  cuponCodigo: z.preprocess(
    (valor) =>
      valor === undefined || valor === null || valor === ""
        ? undefined
        : valor,
    z
      .string({ error: "cuponCodigo debe ser texto" })
      .trim()
      .min(1, "cuponCodigo no puede estar vacío")
      .max(50, "cuponCodigo no puede superar los 50 caracteres")
      .transform((valor) => valor.toUpperCase())
      .optional()
  ),
  envio: envioSchema,
  metodoPago: z
    .enum(METODOS_PAGO, {
      error:
        "El método de pago debe ser yape, plin, transferencia o contra_entrega",
    })
    .optional()
    .default("yape"),
});

export const actualizarEstadoPedidoSchema = z.object({
  estado: z.enum(ESTADOS_PEDIDO, {
    error: "El estado debe ser pendiente, pagado, enviado, entregado o cancelado",
  }),
});

export const paginacionPedidosQuerySchema = z.object({
  page: z.preprocess(
    (valor) => (valor === undefined || valor === "" ? 1 : valor),
    enteroPositivo("page")
  ),
  limit: z.preprocess(
    (valor) => (valor === undefined || valor === "" ? 10 : valor),
    enteroPositivo("limit")
  ),
});

export const pedidosQuerySchema = paginacionPedidosQuerySchema.extend({
  estado: z.preprocess(
    (valor) => (valor === undefined || valor === "" ? undefined : valor),
    z.enum(ESTADOS_PEDIDO, {
      error: "El estado debe ser pendiente, pagado, enviado, entregado o cancelado",
    }).optional()
  ),
});
