import "dotenv/config";
import express from "express";
import helmet from "helmet";
import cors from "cors";
import { rateLimit } from "express-rate-limit";
import swaggerUi from "swagger-ui-express";
import openapi from "./docs/openapi.js";
import authRoutes from "./routes/auth.routes.js";
import productosRoutes from "./routes/productos.routes.js";
import pedidosRoutes from "./routes/pedidos.routes.js";
import cuponesRoutes from "./routes/cupones.routes.js";
import categoriasRoutes from "./routes/categorias.routes.js";
import variantesRoutes from "./routes/variantes.routes.js";
import uploadsRoutes from "./routes/uploads.routes.js";
import adminRoutes from "./routes/admin.routes.js";
import reclamosRoutes from "./routes/reclamos.routes.js";

const esProduccion = process.env.NODE_ENV === "production";
const jwtSecret = process.env.JWT_SECRET;

if (esProduccion && (!jwtSecret || jwtSecret.length < 32)) {
  console.error(
    "Error de configuración: JWT_SECRET debe estar definido y tener al menos 32 caracteres en producción."
  );
  process.exit(1);
}

const app = express();

app.use(helmet());

const origenesPorDefecto = "http://localhost:3000,http://localhost:3001";
const origenesPermitidos = (process.env.CORS_ORIGIN?.trim() || origenesPorDefecto)
  .split(",")
  .map((origen) => origen.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || origenesPermitidos.includes(origin)) {
        return callback(null, true);
      }
      return callback(null, false);
    },
  })
);

app.use(express.json());

const limiteGeneral = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Demasiadas peticiones, intenta de nuevo más tarde" },
});

const limiteAuth = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Demasiados intentos de autenticación, intenta de nuevo más tarde" },
});

const limiteCupones = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Demasiados intentos de validación de cupón, intenta de nuevo más tarde" },
});

const limiteReclamos = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  skip: (req) => req.method !== "POST",
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Demasiados reclamos enviados desde esta IP. Intenta de nuevo en una hora" },
});

app.use(limiteGeneral);

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

const mostrarDocs = !esProduccion || process.env.ENABLE_DOCS === "true";
if (mostrarDocs) {
  app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(openapi));
}

app.use("/api/auth/login", limiteAuth);
app.use("/api/auth/register", limiteAuth);
app.use("/api/cupones/validar", limiteCupones);
app.use("/api/reclamos", limiteReclamos);
app.use("/api/auth", authRoutes);
app.use("/api/productos", productosRoutes);
app.use("/api/pedidos", pedidosRoutes);
app.use("/api/cupones", cuponesRoutes);
app.use("/api/categorias", categoriasRoutes);
app.use("/api/variantes", variantesRoutes);
app.use("/api/uploads", uploadsRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/reclamos", reclamosRoutes);

app.use((_req, res) => {
  res.status(404).json({ error: "Ruta no encontrada" });
});

app.use((error, _req, res, _next) => {
  if (res.headersSent) {
    return;
  }

  console.error(error);

  if (esProduccion) {
    return res.status(500).json({ error: "Error interno" });
  }

  return res.status(500).json({
    error: "Error interno",
    message: error.message,
  });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Servidor escuchando en http://localhost:${PORT}`);
});
