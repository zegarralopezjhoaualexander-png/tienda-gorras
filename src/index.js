import express from "express";
import cors from "cors";
import prisma from "./lib/prisma.js";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/api/productos", async (req, res, next) => {
  try {
    const pageRaw = Number.parseInt(req.query.page, 10);
    const limitRaw = Number.parseInt(req.query.limit, 10);
    const page = Number.isInteger(pageRaw) && pageRaw > 0 ? pageRaw : 1;
    const limit =
      Number.isInteger(limitRaw) && limitRaw > 0
        ? Math.min(limitRaw, 50)
        : 12;

    const where = { activo: true };

    if (
      req.query.categoriaId !== undefined &&
      req.query.categoriaId !== ""
    ) {
      const categoriaId = Number(req.query.categoriaId);
      if (!Number.isInteger(categoriaId)) {
        return res.status(400).json({ error: "categoriaId inválido" });
      }
      where.categoriaId = categoriaId;
    }

    if (typeof req.query.nombre === "string" && req.query.nombre.trim() !== "") {
      where.nombre = {
        contains: req.query.nombre.trim(),
        mode: "insensitive",
      };
    }

    const [data, total] = await Promise.all([
      prisma.producto.findMany({
        where,
        include: { categoria: true, variantes: true },
        orderBy: { id: "asc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.producto.count({ where }),
    ]);

    res.json({
      data,
      meta: { page, limit, total },
    });
  } catch (error) {
    next(error);
  }
});

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({ error: "Error interno del servidor" });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Servidor escuchando en http://localhost:${PORT}`);
});
