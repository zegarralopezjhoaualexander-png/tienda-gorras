/*
  Warnings:

  - Added the required column `varianteId` to the `DetallePedido` table without a default value. This is not possible if the table is not empty.
  - Added the required column `ciudad` to the `Pedido` table without a default value. This is not possible if the table is not empty.
  - Added the required column `direccion` to the `Pedido` table without a default value. This is not possible if the table is not empty.
  - Added the required column `nombreContacto` to the `Pedido` table without a default value. This is not possible if the table is not empty.
  - Added the required column `subtotal` to the `Pedido` table without a default value. This is not possible if the table is not empty.
  - Added the required column `telefono` to the `Pedido` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "DetallePedido" ADD COLUMN     "varianteId" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "Pedido" ADD COLUMN     "ciudad" TEXT NOT NULL,
ADD COLUMN     "descuento" DECIMAL(10,2) NOT NULL DEFAULT 0,
ADD COLUMN     "direccion" TEXT NOT NULL,
ADD COLUMN     "nombreContacto" TEXT NOT NULL,
ADD COLUMN     "notas" TEXT,
ADD COLUMN     "subtotal" DECIMAL(10,2) NOT NULL,
ADD COLUMN     "telefono" TEXT NOT NULL;

-- AddForeignKey
ALTER TABLE "DetallePedido" ADD CONSTRAINT "DetallePedido_varianteId_fkey" FOREIGN KEY ("varianteId") REFERENCES "Variante"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
