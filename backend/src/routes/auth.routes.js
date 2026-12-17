import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import prisma from "../lib/prisma.js";
import auth from "../middlewares/auth.js";
import { validar } from "../validators/validar.js";
import { registerSchema, loginSchema } from "../validators/auth.schemas.js";

const router = Router();
const CREDENCIALES_INVALIDAS = "Credenciales inválidas";

router.post("/register", validar(registerSchema), async (req, res, next) => {
  try {
    const { nombre, email, password } = req.body;
    const passwordHash = await bcrypt.hash(password, 10);

    const usuario = await prisma.usuario.create({
      data: {
        nombre,
        email,
        password: passwordHash,
        rol: "cliente",
      },
      select: { id: true, nombre: true, email: true, rol: true },
    });

    return res.status(201).json({ usuario });
  } catch (error) {
    if (error?.code === "P2002") {
      return res.status(409).json({ error: "El email ya está registrado" });
    }
    return next(error);
  }
});

router.post("/login", validar(loginSchema), async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const usuario = await prisma.usuario.findUnique({
      where: { email },
    });

    if (!usuario) {
      return res.status(401).json({ error: CREDENCIALES_INVALIDAS });
    }

    const passwordValida = await bcrypt.compare(password, usuario.password);

    if (!passwordValida) {
      return res.status(401).json({ error: CREDENCIALES_INVALIDAS });
    }

    const token = jwt.sign(
      { id: usuario.id, rol: usuario.rol },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    return res.json({ token });
  } catch (error) {
    return next(error);
  }
});

router.get("/perfil", auth, async (req, res, next) => {
  try {
    const usuario = await prisma.usuario.findUnique({
      where: { id: req.usuario.id },
      select: { id: true, nombre: true, email: true, rol: true },
    });

    if (!usuario) {
      return res.status(404).json({ error: "Usuario no encontrado" });
    }

    return res.json({ usuario });
  } catch (error) {
    return next(error);
  }
});

export default router;
