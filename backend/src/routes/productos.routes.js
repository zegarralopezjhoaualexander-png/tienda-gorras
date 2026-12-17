import { Router } from "express";
import prisma from "../lib/prisma.js";
import auth, { authOpcional } from "../middlewares/auth.js";
import { permitir } from "../middlewares/permitir.js";
import { validar } from "../validators/validar.js";
import {
  productoSchema,
  productoUpdateSchema,
  productosQuerySchema,
  varianteSchema,
} from "../validators/producto.schemas.js";

const router = Router();

const ordenesProductos = {
  precio_asc: { precio: "asc" },
  precio_desc: { precio: "desc" },
  recientes: { id: "desc" },
};

function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

router.get(
  "/",
  authOpcional,
  validar(productosQuerySchema, "query"),
  async (req, res, next) => {
  try {
    const { page, limit, categoriaId, nombre, incluirInactivos, orden } =
      req.validatedQuery;
    const limitFinal = Math.min(limit, 50);
    const esAdmin = req.usuario?.rol === "admin";
    const where = {};

    if (!(esAdmin && incluirInactivos === true)) {
      where.activo = true;
    }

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
        orderBy: orden
          ? ordenesProductos[orden]
          : [{ id: "asc" }],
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
  }
);

router.get("/:id", authOpcional, async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) {
      return res.status(400).json({ error: "ID inválido" });
    }

    const esAdmin = req.usuario?.rol === "admin";
    const producto = await prisma.producto.findFirst({
      where: esAdmin ? { id } : { id, activo: true },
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

router.post(
  "/:id/variantes",
  auth,
  permitir("admin"),
  validar(varianteSchema),
  async (req, res, next) => {
    try {
      const id = parseId(req.params.id);
      if (!id) {
        return res.status(400).json({ error: "ID inválido" });
      }

      const producto = await prisma.producto.findUnique({ where: { id } });
      if (!producto) {
        return res.status(404).json({ error: "Producto no encontrado" });
      }

      const variante = await prisma.variante.create({
        data: {
          productoId: id,
          color: req.body.color,
          talla: req.body.talla ?? null,
          stock: req.body.stock,
        },
      });

      return res.status(201).json({ variante });
    } catch (error) {
      if (error?.code === "P2003") {
        return res.status(404).json({ error: "Producto no encontrado" });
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
