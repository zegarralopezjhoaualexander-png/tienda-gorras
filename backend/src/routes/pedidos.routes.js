import { Router } from "express";
import prisma from "../lib/prisma.js";
import {
  calcularDescuentoCentimos,
  centimosADecimal,
  precioACentimos,
} from "../lib/dinero.js";
import { enviarConfirmacionPedido } from "../lib/email.js";
import auth from "../middlewares/auth.js";
import { permitir } from "../middlewares/permitir.js";
import { validar } from "../validators/validar.js";
import {
  actualizarEstadoPedidoSchema,
  crearPedidoSchema,
  paginacionPedidosQuerySchema,
  pedidosQuerySchema,
} from "../validators/pedido.schemas.js";

const router = Router();

const selectUsuario = {
  id: true,
  nombre: true,
  email: true,
  rol: true,
};

const includeDetalle = {
  producto: true,
  variante: true,
};

const includePedido = {
  cupon: true,
  detalles: { include: includeDetalle },
};

const includePedidoAdmin = {
  usuario: { select: selectUsuario },
  cupon: true,
  detalles: { include: includeDetalle },
};

class ErrorPedido extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function etiquetaVariante(variante) {
  const talla = variante.talla ? `, talla ${variante.talla}` : "";
  return `${variante.producto.nombre} (${variante.color}${talla})`;
}

router.post(
  "/",
  auth,
  validar(crearPedidoSchema),
  async (req, res, next) => {
    try {
      const { items, cuponCodigo, envio, metodoPago } = req.body;

      const usuario = await prisma.usuario.findUnique({
        where: { id: req.usuario.id },
        select: { nombre: true, email: true },
      });

      const pedido = await prisma.$transaction(async (tx) => {
        const variantes = await tx.variante.findMany({
          where: {
            id: { in: [...new Set(items.map((item) => item.varianteId))] },
          },
          include: { producto: true },
        });

        const variantesPorId = new Map(
          variantes.map((variante) => [variante.id, variante])
        );

        for (const item of items) {
          const variante = variantesPorId.get(item.varianteId);

          if (!variante) {
            throw new ErrorPedido(
              400,
              `La variante ${item.varianteId} no existe`
            );
          }

          if (!variante.producto.activo) {
            throw new ErrorPedido(
              400,
              `El producto "${variante.producto.nombre}" está inactivo`
            );
          }

          if (variante.stock < item.cantidad) {
            throw new ErrorPedido(
              400,
              `Stock insuficiente para ${etiquetaVariante(variante)}. Disponible: ${variante.stock}, solicitado: ${item.cantidad}`
            );
          }
        }

        let cupon = null;

        if (cuponCodigo) {
          cupon = await tx.cupon.findUnique({
            where: { codigo: cuponCodigo },
          });

          if (!cupon || !cupon.activo) {
            throw new ErrorPedido(400, "Cupón inválido o inactivo");
          }
        }

        let subtotalCentimos = 0;

        const lineas = items.map((item) => {
          const variante = variantesPorId.get(item.varianteId);
          const precioCentimos = precioACentimos(variante.producto.precio);
          subtotalCentimos += precioCentimos * item.cantidad;

          return {
            productoId: variante.productoId,
            varianteId: variante.id,
            cantidad: item.cantidad,
            precio: centimosADecimal(precioCentimos),
          };
        });

        const descuentoCentimos = cupon
          ? calcularDescuentoCentimos(subtotalCentimos, cupon.descuento)
          : 0;
        const totalCentimos = subtotalCentimos - descuentoCentimos;

        for (const linea of lineas) {
          const actualizacion = await tx.variante.updateMany({
            where: {
              id: linea.varianteId,
              stock: { gte: linea.cantidad },
            },
            data: {
              stock: { decrement: linea.cantidad },
            },
          });

          if (actualizacion.count !== 1) {
            const variante = variantesPorId.get(linea.varianteId);
            throw new ErrorPedido(
              400,
              `Stock insuficiente para ${etiquetaVariante(variante)}`
            );
          }
        }

        return tx.pedido.create({
          data: {
            usuarioId: req.usuario.id,
            estado: "pendiente",
            metodoPago,
            nombreContacto: envio.nombre,
            telefono: envio.telefono,
            direccion: envio.direccion,
            ciudad: envio.ciudad,
            notas: envio.notas ?? null,
            subtotal: centimosADecimal(subtotalCentimos),
            descuento: centimosADecimal(descuentoCentimos),
            total: centimosADecimal(totalCentimos),
            cuponId: cupon?.id ?? null,
            detalles: { create: lineas },
          },
          include: includePedido,
        });
      });

      await enviarConfirmacionPedido({ pedido, usuario });

      return res.status(201).json({ pedido });
    } catch (error) {
      if (error instanceof ErrorPedido) {
        return res.status(error.status).json({ error: error.message });
      }
      if (error?.code === "P2003") {
        return res.status(400).json({ error: "El usuario no existe" });
      }
      return next(error);
    }
  }
);

router.get(
  "/mis-pedidos",
  auth,
  validar(paginacionPedidosQuerySchema, "query"),
  async (req, res, next) => {
    try {
      const { page, limit } = req.validatedQuery;
      const limitFinal = Math.min(limit, 50);
      const where = { usuarioId: req.usuario.id };

      const [data, total] = await Promise.all([
        prisma.pedido.findMany({
          where,
          include: includePedido,
          orderBy: [{ fecha: "desc" }, { id: "desc" }],
          skip: (page - 1) * limitFinal,
          take: limitFinal,
        }),
        prisma.pedido.count({ where }),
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

router.get(
  "/",
  auth,
  permitir("admin"),
  validar(pedidosQuerySchema, "query"),
  async (req, res, next) => {
    try {
      const { page, limit, estado } = req.validatedQuery;
      const limitFinal = Math.min(limit, 50);
      const where = estado ? { estado } : {};

      const [data, total] = await Promise.all([
        prisma.pedido.findMany({
          where,
          include: includePedidoAdmin,
          orderBy: [{ fecha: "desc" }, { id: "desc" }],
          skip: (page - 1) * limitFinal,
          take: limitFinal,
        }),
        prisma.pedido.count({ where }),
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

router.get("/:id", auth, async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) {
      return res.status(400).json({ error: "ID inválido" });
    }

    const pedido = await prisma.pedido.findUnique({
      where: { id },
      include: includePedidoAdmin,
    });

    if (
      !pedido ||
      (req.usuario.rol !== "admin" && pedido.usuarioId !== req.usuario.id)
    ) {
      return res.status(404).json({ error: "Pedido no encontrado" });
    }

    return res.json({ pedido });
  } catch (error) {
    return next(error);
  }
});

router.patch(
  "/:id/estado",
  auth,
  permitir("admin"),
  validar(actualizarEstadoPedidoSchema),
  async (req, res, next) => {
    try {
      const id = parseId(req.params.id);
      if (!id) {
        return res.status(400).json({ error: "ID inválido" });
      }

      const { estado } = req.body;

      const pedido = await prisma.$transaction(async (tx) => {
        const existente = await tx.pedido.findUnique({
          where: { id },
          include: { detalles: true },
        });

        if (!existente) {
          throw new ErrorPedido(404, "Pedido no encontrado");
        }

        if (existente.estado === "cancelado") {
          throw new ErrorPedido(400, "El pedido ya está cancelado");
        }

        if (existente.estado === "entregado") {
          throw new ErrorPedido(
            400,
            "Un pedido entregado no puede cambiar de estado"
          );
        }

        const actualizacion = await tx.pedido.updateMany({
          where: { id, estado: existente.estado },
          data: { estado },
        });

        if (actualizacion.count !== 1) {
          throw new ErrorPedido(
            400,
            "El estado del pedido cambió, intenta de nuevo"
          );
        }

        if (estado === "cancelado") {
          for (const detalle of existente.detalles) {
            await tx.variante.update({
              where: { id: detalle.varianteId },
              data: { stock: { increment: detalle.cantidad } },
            });
          }
        }

        return tx.pedido.findUnique({
          where: { id },
          include: includePedidoAdmin,
        });
      });

      return res.json({ pedido });
    } catch (error) {
      if (error instanceof ErrorPedido) {
        return res.status(error.status).json({ error: error.message });
      }
      return next(error);
    }
  }
);

export default router;
