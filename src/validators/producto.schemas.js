import { z } from "zod";

const varianteSchema = z.object({
  color: z
    .string({ error: "El color es obligatorio" })
    .trim()
    .min(1, "El color es obligatorio"),
  talla: z
    .string({ error: "La talla es inválida" })
    .trim()
    .nullable()
    .optional(),
  stock: z
    .coerce
    .number({ error: "El stock debe ser numérico" })
    .int("El stock debe ser un entero")
    .min(0, "El stock no puede ser negativo")
    .default(0),
});

export const productoSchema = z.object({
  nombre: z
    .string({ error: "El nombre es obligatorio" })
    .trim()
    .min(1, "El nombre es obligatorio")
    .max(200, "El nombre no puede superar los 200 caracteres"),
  descripcion: z
    .string({ error: "La descripción es inválida" })
    .trim()
    .max(2000, "La descripción no puede superar los 2000 caracteres")
    .nullable()
    .optional(),
  precio: z
    .coerce
    .number({ error: "El precio es obligatorio y debe ser numérico" })
    .finite("El precio debe ser un número válido")
    .positive("El precio debe ser mayor a 0"),
  imagen: z
    .string({ error: "La imagen debe ser una URL válida" })
    .trim()
    .url("La imagen debe ser una URL válida")
    .max(2048, "La URL de la imagen es demasiado larga")
    .nullable()
    .optional(),
  categoriaId: z
    .coerce
    .number({ error: "categoriaId debe ser un entero" })
    .int("categoriaId debe ser un entero")
    .positive("categoriaId debe ser mayor a 0")
    .nullable()
    .optional(),
  activo: z
    .boolean({ error: "activo debe ser un booleano" })
    .optional(),
  variantes: z
    .array(varianteSchema, { error: "variantes debe ser un arreglo" })
    .optional(),
});

export const productoUpdateSchema = productoSchema.partial();

const enteroPositivoQuery = (campo) =>
  z.coerce
    .number({ error: `${campo} debe ser un entero positivo` })
    .int(`${campo} debe ser un entero positivo`)
    .positive(`${campo} debe ser un entero positivo`);

export const productosQuerySchema = z.object({
  page: z
    .preprocess(
      (valor) => (valor === undefined || valor === "" ? 1 : valor),
      enteroPositivoQuery("page")
    ),
  limit: z.preprocess(
    (valor) => (valor === undefined || valor === "" ? 12 : valor),
    enteroPositivoQuery("limit")
  ),
  categoriaId: z.preprocess(
    (valor) =>
      valor === undefined || valor === "" ? undefined : valor,
    enteroPositivoQuery("categoriaId").optional()
  ),
  nombre: z.preprocess(
    (valor) =>
      valor === undefined || valor === "" ? undefined : valor,
    z.string({ error: "nombre debe ser texto" }).trim().max(200).optional()
  ),
});
