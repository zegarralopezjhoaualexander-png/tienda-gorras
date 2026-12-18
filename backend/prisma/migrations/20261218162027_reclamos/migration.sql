-- CreateTable
CREATE TABLE "Reclamo" (
    "id" SERIAL NOT NULL,
    "fecha" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "tipo" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "documento" TEXT NOT NULL,
    "telefono" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "direccion" TEXT NOT NULL,
    "bienContratado" TEXT NOT NULL,
    "monto" DECIMAL(10,2),
    "detalle" TEXT NOT NULL,
    "pedidoDeseado" TEXT NOT NULL,
    "estado" TEXT NOT NULL DEFAULT 'pendiente',
    "respuesta" TEXT,
    "fechaRespuesta" TIMESTAMP(3),

    CONSTRAINT "Reclamo_pkey" PRIMARY KEY ("id")
);
