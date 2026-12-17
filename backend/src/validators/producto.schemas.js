import { z } from "zod";

const colorSchema = z
  .string({ error: "El color es obligatorio" })
  .trim()
  .min(1, "El color es obligatorio")
  .max(80, "El color no puede superar los 80 caracteres");

const tallaSchema = z
  .string({ error: "La talla es inválida" })
  .trim()
  .max(40, "La talla no puede superar los 40 caracteres")
  .nullable()
  .optional();

const stockSchema = z.coerce
  .number({ error: "El stock debe ser numérico" })
  .int("El stock debe ser un entero")
  .min(0, "El stock no puede ser negativo");

export const varianteSchema = z.object({
  color: colorSchema,
  talla: tallaSchema,
  stock: stockSchema.default(0),
});

export const varianteUpdateSchema = z
  .object({
    color: colorSchema.optional(),
    talla: tallaSchema,
    stock: stockSchema.optional(),
  })
  .refine(
    (data) =>
      data.color !== undefined ||
      data.talla !== undefined ||
      data.stock !== undefined,
    { message: "Debes enviar al menos un campo de la variante" }
  );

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
  incluirInactivos: z.preprocess(
    (valor) => {
      if (valor === undefined || valor === "") return undefined;
      if (valor === "true") return true;
      if (valor === "false") return false;
      return valor;
    },
    z
      .boolean({ error: "incluirInactivos debe ser true o false" })
      .optional()
  ),
  orden: z.preprocess(
    (valor) => (valor === undefined || valor === "" ? undefined : valor),
    z
      .enum(["precio_asc", "precio_desc", "recientes"], {
        error: "orden debe ser precio_asc, precio_desc o recientes",
      })
      .optional()
  ),
});
