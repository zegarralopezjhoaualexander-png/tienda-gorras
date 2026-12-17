import { Router } from "express";
import prisma from "../lib/prisma.js";
import auth from "../middlewares/auth.js";
import { permitir } from "../middlewares/permitir.js";
import { ESTADOS_PEDIDO } from "../validators/pedido.schemas.js";

const router = Router();

router.get(
  "/resumen",
  auth,
  permitir("admin"),
  async (_req, res, next) => {
    try {
      const [conteos, ventas, productosActivos, stockBajo] = await Promise.all([
        prisma.pedido.groupBy({
          by: ["estado"],
          _count: { _all: true },
        }),
        prisma.pedido.aggregate({
          where: { estado: { not: "cancelado" } },
          _sum: { total: true },
        }),
        prisma.producto.count({ where: { activo: true } }),
        prisma.variante.findMany({
          where: { stock: { lte: 3 } },
          include: {
            producto: { select: { id: true, nombre: true } },
          },
          orderBy: [{ stock: "asc" }, { id: "asc" }],
        }),
      ]);

      const pedidosPorEstado = Object.fromEntries(
        ESTADOS_PEDIDO.map((estado) => [estado, 0])
      );
      for (const grupo of conteos) {
        pedidosPorEstado[grupo.estado] = grupo._count._all;
      }

      const totalPedidos = conteos.reduce(
        (total, grupo) => total + grupo._count._all,
        0
      );

      return res.json({
        resumen: {
          pedidosPorEstado,
          totalPedidos,
          ventasTotales: ventas._sum.total
            ? ventas._sum.total.toString()
            : "0.00",
          productosActivos,
          stockBajo,
        },
      });
    } catch (error) {
      return next(error);
    }
  }
);

export default router;
