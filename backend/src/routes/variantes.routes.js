import { Router } from "express";
import prisma from "../lib/prisma.js";
import auth from "../middlewares/auth.js";
import { permitir } from "../middlewares/permitir.js";
import { validar } from "../validators/validar.js";
import { varianteUpdateSchema } from "../validators/producto.schemas.js";

const router = Router();

function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

router.patch(
  "/:id",
  auth,
  permitir("admin"),
  validar(varianteUpdateSchema),
  async (req, res, next) => {
    try {
      const id = parseId(req.params.id);
      if (!id) {
        return res.status(400).json({ error: "ID inválido" });
      }

      const data = {};
      for (const campo of ["color", "talla", "stock"]) {
        if (req.body[campo] !== undefined) {
          data[campo] = req.body[campo];
        }
      }

      const variante = await prisma.variante.update({
        where: { id },
        data,
      });

      return res.json({ variante });
    } catch (error) {
      if (error?.code === "P2025") {
        return res.status(404).json({ error: "Variante no encontrada" });
      }
      return next(error);
    }
  }
);

router.delete(
  "/:id",
  auth,
  permitir("admin"),
  async (req, res, next) => {
    try {
      const id = parseId(req.params.id);
      if (!id) {
        return res.status(400).json({ error: "ID inválido" });
      }

      const variante = await prisma.variante.findUnique({
        where: { id },
        include: { _count: { select: { detalles: true } } },
      });

      if (!variante) {
        return res.status(404).json({ error: "Variante no encontrada" });
      }

      if (variante._count.detalles > 0) {
        return res.status(409).json({
          error:
            "No se puede eliminar la variante porque tiene pedidos asociados",
        });
      }

      await prisma.variante.delete({ where: { id } });

      return res.json({ message: "Variante eliminada" });
    } catch (error) {
      if (error?.code === "P2025") {
        return res.status(404).json({ error: "Variante no encontrada" });
      }
      if (error?.code === "P2003") {
        return res.status(409).json({
          error:
            "No se puede eliminar la variante porque tiene pedidos asociados",
        });
      }
      return next(error);
    }
  }
);

export default router;
