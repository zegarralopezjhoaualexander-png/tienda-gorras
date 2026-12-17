import { Router } from "express";
import prisma from "../lib/prisma.js";
import auth, { authOpcional } from "../middlewares/auth.js";
import { permitir } from "../middlewares/permitir.js";
import { validar } from "../validators/validar.js";
import { categoriaSchema } from "../validators/categoria.schemas.js";

const router = Router();

function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

router.get("/", authOpcional, async (req, res, next) => {
  try {
    const esAdmin = req.usuario?.rol === "admin";
    const where = esAdmin
      ? {}
      : { productos: { some: { activo: true } } };

    const categorias = await prisma.categoria.findMany({
      where,
      orderBy: { nombre: "asc" },
    });

    return res.json({ data: categorias });
  } catch (error) {
    return next(error);
  }
});

router.post(
  "/",
  auth,
  permitir("admin"),
  validar(categoriaSchema),
  async (req, res, next) => {
    try {
      const categoria = await prisma.categoria.create({
        data: { nombre: req.body.nombre },
      });

      return res.status(201).json({ categoria });
    } catch (error) {
      if (error?.code === "P2002") {
        return res.status(409).json({ error: "La categoría ya existe" });
      }
      return next(error);
    }
  }
);

router.put(
  "/:id",
  auth,
  permitir("admin"),
  validar(categoriaSchema),
  async (req, res, next) => {
    try {
      const id = parseId(req.params.id);
      if (!id) {
        return res.status(400).json({ error: "ID inválido" });
      }

      const categoria = await prisma.categoria.update({
        where: { id },
        data: { nombre: req.body.nombre },
      });

      return res.json({ categoria });
    } catch (error) {
      if (error?.code === "P2025") {
        return res.status(404).json({ error: "Categoría no encontrada" });
      }
      if (error?.code === "P2002") {
        return res.status(409).json({ error: "La categoría ya existe" });
      }
      return next(error);
    }
  }
);

export default router;
