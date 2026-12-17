import { z } from "zod";

const codigoSchema = z
  .string({ error: "El código es obligatorio" })
  .trim()
  .min(1, "El código es obligatorio")
  .max(50, "El código no puede superar los 50 caracteres")
  .transform((valor) => valor.toUpperCase());

const codigoCrearSchema = z
  .string({ error: "El código es obligatorio" })
  .trim()
  .min(3, "El código debe tener al menos 3 caracteres")
  .max(50, "El código no puede superar los 50 caracteres")
  .transform((valor) => valor.toUpperCase());

export const validarCuponSchema = z.object({
  codigo: codigoSchema,
});

export const crearCuponSchema = z.object({
  codigo: codigoCrearSchema,
  descuento: z.coerce
    .number({ error: "El descuento debe ser un entero" })
    .int("El descuento debe ser un entero")
    .min(1, "El descuento debe ser al menos 1")
    .max(90, "El descuento no puede superar 90"),
  activo: z.boolean({ error: "activo debe ser un booleano" }).optional(),
});

export const actualizarCuponSchema = z.object({
  activo: z.boolean({ error: "activo debe ser un booleano" }),
});
