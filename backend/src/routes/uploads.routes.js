import { Router } from "express";
import { v2 as cloudinary } from "cloudinary";
import auth from "../middlewares/auth.js";
import { permitir } from "../middlewares/permitir.js";

const router = Router();

const CARPETA_UPLOADS = "tienda-gorras/productos";

router.post(
  "/firma",
  auth,
  permitir("admin"),
  async (_req, res, next) => {
    try {
      const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
      const apiKey = process.env.CLOUDINARY_API_KEY;
      const apiSecret = process.env.CLOUDINARY_API_SECRET;

      if (!cloudName || !apiKey || !apiSecret) {
        return res.status(503).json({
          error:
            "El servicio de subida de imágenes no está configurado. Contacta al administrador.",
        });
      }

      const timestamp = Math.floor(Date.now() / 1000);
      const folder = CARPETA_UPLOADS;
      const signature = cloudinary.utils.api_sign_request(
        { timestamp, folder },
        apiSecret
      );

      return res.json({
        cloudName,
        apiKey,
        timestamp,
        signature,
        folder,
      });
    } catch (error) {
      return next(error);
    }
  }
);

export default router;
