import { z } from "zod";

export const TIPOS_RECLAMO = ["reclamo", "queja"];
export const ESTADOS_RECLAMO = ["pendiente", "atendido"];

function limpiarTexto(valor) {
  if (typeof valor !== "string") {
    return valor;
  }

  return valor
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/<[^>]*>/g, " ")
    .replace(/[<>]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function campoTexto(etiqueta, min, max) {
  return z.preprocess(
    (valor) => limpiarTexto(valor),
    z
      .string({ error: `${etiqueta} es obligatorio` })
      .min(min, `${etiqueta} debe tener al menos ${min} caracteres`)
      .max(max, `${etiqueta} no puede superar los ${max} caracteres`)
  );
}

const documentoTexto = campoTexto("El documento", 6, 20).pipe(
  z
    .string()
    .regex(
      /^[A-Za-z0-9-]+$/,
      "El documento solo puede contener letras, números y guiones"
    )
    .transform((valor) => valor.toUpperCase())
);

const telefonoSchema = z.preprocess(
  (valor) => limpiarTexto(valor),
  z
    .string({ error: "El teléfono es obligatorio" })
    .min(6, "El teléfono debe tener al menos 6 caracteres")
    .max(30, "El teléfono no puede superar los 30 caracteres")
    .regex(
      /^[0-9+()\-\s]+$/,
      "El teléfono solo puede contener números, espacios, +, - y paréntesis"
    )
);

const emailSchema = z.preprocess(
  (valor) => limpiarTexto(valor),
  z
    .string({ error: "El email es obligatorio" })
    .toLowerCase()
    .email("El email no es válido")
    .max(150, "El email no puede superar los 150 caracteres")
);

const montoSchema = z.preprocess(
  (valor) => {
    if (
      valor === undefined ||
      valor === null ||
      (typeof valor === "string" && valor.trim() === "")
    ) {
      return undefined;
    }
    return valor;
  },
  z.coerce
    .number({ error: "El monto debe ser un número" })
    .finite("El monto debe ser un número válido")
    .min(0, "El monto no puede ser negativo")
    .max(99999999.99, "El monto no puede superar 99999999.99")
    .transform((valor) => Math.round(valor * 100) / 100)
    .optional()
);

const enteroPositivo = (campo) =>
  z.coerce
    .number({ error: `${campo} debe ser un entero positivo` })
    .int(`${campo} debe ser un entero positivo`)
    .positive(`${campo} debe ser un entero positivo`);

export const crearReclamoSchema = z.object({
  tipo: z.enum(TIPOS_RECLAMO, {
    error: "El tipo debe ser reclamo o queja",
  }),
  nombre: campoTexto("El nombre completo", 2, 120),
  documento: documentoTexto,
  telefono: telefonoSchema,
  email: emailSchema,
  direccion: campoTexto("La dirección", 5, 250),
  bienContratado: campoTexto("El bien contratado", 3, 250),
  monto: montoSchema,
  detalle: campoTexto("El detalle", 10, 2000),
  pedidoDeseado: campoTexto("El pedido del consumidor", 5, 1000),
});

export const reclamosQuerySchema = z.object({
  page: z.preprocess(
    (valor) => (valor === undefined || valor === "" ? 1 : valor),
    enteroPositivo("page")
  ),
  limit: z.preprocess(
    (valor) => (valor === undefined || valor === "" ? 10 : valor),
    enteroPositivo("limit")
  ),
  estado: z.preprocess(
    (valor) => (valor === undefined || valor === "" ? undefined : valor),
    z
      .enum(ESTADOS_RECLAMO, {
        error: "El estado debe ser pendiente o atendido",
      })
      .optional()
  ),
});

export const responderReclamoSchema = z.object({
  respuesta: campoTexto("La respuesta", 5, 2000),
});
