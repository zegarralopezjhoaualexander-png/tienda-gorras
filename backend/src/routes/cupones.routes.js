import { Router } from "express";
import prisma from "../lib/prisma.js";
import auth from "../middlewares/auth.js";
import { permitir } from "../middlewares/permitir.js";
import { validar } from "../validators/validar.js";
import {
  actualizarCuponSchema,
  crearCuponSchema,
  validarCuponSchema,
} from "../validators/cupon.schemas.js";

const router = Router();

function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

router.post(
  "/validar",
  validar(validarCuponSchema),
  async (req, res, next) => {
    try {
      const { codigo } = req.body;
      const cupon = await prisma.cupon.findUnique({ where: { codigo } });

      if (!cupon || !cupon.activo) {
        return res.status(404).json({ error: "Cupón no válido" });
      }

      return res.json({
        codigo: cupon.codigo,
        descuento: cupon.descuento,
      });
    } catch (error) {
      return next(error);
    }
  }
);

router.get("/", auth, permitir("admin"), async (_req, res, next) => {
  try {
    const cupones = await prisma.cupon.findMany({
      orderBy: { id: "asc" },
    });

    return res.json({ data: cupones });
  } catch (error) {
    return next(error);
  }
});

router.post(
  "/",
  auth,
  permitir("admin"),
  validar(crearCuponSchema),
  async (req, res, next) => {
    try {
      const { codigo, descuento, activo } = req.body;
      const data = { codigo, descuento };

      if (activo !== undefined) {
        data.activo = activo;
      }

      const cupon = await prisma.cupon.create({ data });

      return res.status(201).json({ cupon });
    } catch (error) {
      if (error?.code === "P2002") {
        return res.status(409).json({ error: "El código de cupón ya existe" });
      }
      return next(error);
    }
  }
);

router.patch(
  "/:id",
  auth,
  permitir("admin"),
  validar(actualizarCuponSchema),
  async (req, res, next) => {
    try {
      const id = parseId(req.params.id);
      if (!id) {
        return res.status(400).json({ error: "ID inválido" });
      }

      const cupon = await prisma.cupon.update({
        where: { id },
        data: { activo: req.body.activo },
      });

      return res.json({ cupon });
    } catch (error) {
      if (error?.code === "P2025") {
        return res.status(404).json({ error: "Cupón no encontrado" });
      }
      return next(error);
    }
  }
);

export default router;
