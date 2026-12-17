import "dotenv/config";
import bcrypt from "bcryptjs";
import prisma from "../src/lib/prisma.js";

const ADMIN_EMAIL = "admin@tienda.com";

async function main() {
  const password = process.env.ADMIN_PASSWORD;

  if (!password) {
    console.error(
      "Error: la variable de entorno ADMIN_PASSWORD es obligatoria para crear el usuario admin."
    );
    process.exitCode = 1;
    return;
  }

  const passwordHash = await bcrypt.hash(password, 10);

  await prisma.usuario.upsert({
    where: { email: ADMIN_EMAIL },
    update: {
      nombre: "Administrador",
      password: passwordHash,
      rol: "admin",
    },
    create: {
      nombre: "Administrador",
      email: ADMIN_EMAIL,
      password: passwordHash,
      rol: "admin",
    },
  });

  console.log(`Usuario admin creado/actualizado: ${ADMIN_EMAIL}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
