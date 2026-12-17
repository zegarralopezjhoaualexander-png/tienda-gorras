import { Router } from "express";
import prisma from "../lib/prisma.js";
import auth from "../middlewares/auth.js";
import { permitir } from "../middlewares/permitir.js";
import { validar } from "../validators/validar.js";
import {
  productoSchema,
  productoUpdateSchema,
  productosQuerySchema,
} from "../validators/producto.schemas.js";

const router = Router();

function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

router.get("/", validar(productosQuerySchema, "query"), async (req, res, next) => {
  try {
    const { page, limit, categoriaId, nombre } = req.validatedQuery;
    const limitFinal = Math.min(limit, 50);
    const where = { activo: true };

    if (categoriaId !== undefined) {
      where.categoriaId = categoriaId;
    }

    if (nombre !== undefined && nombre !== "") {
      where.nombre = {
        contains: nombre,
        mode: "insensitive",
      };
    }

    const [data, total] = await Promise.all([
      prisma.producto.findMany({
        where,
        include: { categoria: true, variantes: true },
        orderBy: { id: "asc" },
        skip: (page - 1) * limitFinal,
        take: limitFinal,
      }),
      prisma.producto.count({ where }),
    ]);

    return res.json({
      data,
      meta: { page, limit: limitFinal, total },
    });
  } catch (error) {
    return next(error);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) {
      return res.status(400).json({ error: "ID inválido" });
    }

    const producto = await prisma.producto.findFirst({
      where: { id, activo: true },
      include: { categoria: true, variantes: true },
    });

    if (!producto) {
      return res.status(404).json({ error: "Producto no encontrado" });
    }

    return res.json({ producto });
  } catch (error) {
    return next(error);
  }
});

router.post(
  "/",
  auth,
  permitir("admin"),
  validar(productoSchema),
  async (req, res, next) => {
    try {
      const body = req.body;
      const data = {
        nombre: body.nombre,
        precio: body.precio,
      };

      if (body.descripcion !== undefined) data.descripcion = body.descripcion;
      if (body.imagen !== undefined) data.imagen = body.imagen;
      if (body.activo !== undefined) data.activo = body.activo;
      if (body.categoriaId !== undefined) data.categoriaId = body.categoriaId;

      if (body.variantes !== undefined) {
        data.variantes = {
          create: body.variantes.map((variante) => ({
            color: variante.color,
            talla: variante.talla ?? null,
            stock: variante.stock,
          })),
        };
      }

      const producto = await prisma.producto.create({
        data,
        include: { categoria: true, variantes: true },
      });

      return res.status(201).json({ producto });
    } catch (error) {
      if (error?.code === "P2003") {
        return res.status(400).json({ error: "La categoría no existe" });
      }
      return next(error);
    }
  }
);

router.put(
  "/:id",
  auth,
  permitir("admin"),
  validar(productoUpdateSchema),
  async (req, res, next) => {
    try {
      const id = parseId(req.params.id);
      if (!id) {
        return res.status(400).json({ error: "ID inválido" });
      }

      const existente = await prisma.producto.findUnique({ where: { id } });
      if (!existente) {
        return res.status(404).json({ error: "Producto no encontrado" });
      }

      const body = req.body;
      const data = {};

      for (const campo of [
        "nombre",
        "descripcion",
        "precio",
        "imagen",
        "activo",
        "categoriaId",
      ]) {
        if (body[campo] !== undefined) {
          data[campo] = body[campo];
        }
      }

      const producto = await prisma.producto.update({
        where: { id },
        data,
        include: { categoria: true, variantes: true },
      });

      return res.json({ producto });
    } catch (error) {
      if (error?.code === "P2003") {
        return res.status(400).json({ error: "La categoría no existe" });
      }
      if (error?.code === "P2025") {
        return res.status(404).json({ error: "Producto no encontrado" });
      }
      return next(error);
    }
  }
);

router.delete("/:id", auth, permitir("admin"), async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) {
      return res.status(400).json({ error: "ID inválido" });
    }

    const existente = await prisma.producto.findUnique({ where: { id } });
    if (!existente) {
      return res.status(404).json({ error: "Producto no encontrado" });
    }

    const producto = await prisma.producto.update({
      where: { id },
      data: { activo: false },
      include: { categoria: true, variantes: true },
    });

    return res.json({ message: "Producto desactivado", producto });
  } catch (error) {
    if (error?.code === "P2025") {
      return res.status(404).json({ error: "Producto no encontrado" });
    }
    return next(error);
  }
});

export default router;
