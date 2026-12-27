import { Router } from "express";
import { enviarRespuestaReclamo } from "../lib/email.js";
import prisma from "../lib/prisma.js";
import auth from "../middlewares/auth.js";
import { permitir } from "../middlewares/permitir.js";
import { validar } from "../validators/validar.js";
import {
  crearReclamoSchema,
  reclamosQuerySchema,
  responderReclamoSchema,
} from "../validators/reclamo.schemas.js";

const router = Router();

function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function numeroHojaReclamo(id) {
  return `LR-${String(id).padStart(6, "0")}`;
}

function conNumeroHoja(reclamo) {
  return {
    ...reclamo,
    numeroHoja: numeroHojaReclamo(reclamo.id),
  };
}

router.post("/", validar(crearReclamoSchema), async (req, res, next) => {
  try {
    const {
      tipo,
      nombre,
      documento,
      telefono,
      email,
      direccion,
      bienContratado,
      monto,
      detalle,
      pedidoDeseado,
    } = req.body;

    const reclamo = await prisma.reclamo.create({
      data: {
        tipo,
        nombre,
        documento,
        telefono,
        email,
        direccion,
        bienContratado,
        monto: monto ?? null,
        detalle,
        pedidoDeseado,
      },
    });

    const numeroHoja = numeroHojaReclamo(reclamo.id);

    return res.status(201).json({
      reclamo: conNumeroHoja(reclamo),
      numeroHoja,
    });
  } catch (error) {
    return next(error);
  }
});

router.get(
  "/",
  auth,
  permitir("admin"),
  validar(reclamosQuerySchema, "query"),
  async (req, res, next) => {
    try {
      const { page, limit, estado } = req.validatedQuery;
      const limitFinal = Math.min(limit, 50);
      const where = estado ? { estado } : {};

      const [data, total] = await Promise.all([
        prisma.reclamo.findMany({
          where,
          orderBy: [{ fecha: "desc" }, { id: "desc" }],
          skip: (page - 1) * limitFinal,
          take: limitFinal,
        }),
        prisma.reclamo.count({ where }),
      ]);

      return res.json({
        data: data.map(conNumeroHoja),
        meta: { page, limit: limitFinal, total },
      });
    } catch (error) {
      return next(error);
    }
  }
);

router.patch(
  "/:id",
  auth,
  permitir("admin"),
  validar(responderReclamoSchema),
  async (req, res, next) => {
    try {
      const id = parseId(req.params.id);
      if (!id) {
        return res.status(400).json({ error: "ID inválido" });
      }

      const reclamo = await prisma.reclamo.update({
        where: { id },
        data: {
          respuesta: req.body.respuesta,
          estado: "atendido",
          fechaRespuesta: new Date(),
        },
      });

      await enviarRespuestaReclamo({ reclamo });

      return res.json({ reclamo: conNumeroHoja(reclamo) });
    } catch (error) {
      if (error?.code === "P2025") {
        return res.status(404).json({ error: "Reclamo no encontrado" });
      }
      return next(error);
    }
  }
);

export default router;
