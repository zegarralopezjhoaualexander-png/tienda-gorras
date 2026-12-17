import prisma from "../src/lib/prisma.js";

const categorias = [
  { nombre: "Gorras" },
  { nombre: "Accesorios" },
];

const productos = [
  { nombre: "Gorra Snapback Negra", precio: "45.90", categoria: "Gorras" },
  { nombre: "Trucker Roja", precio: "39.90", categoria: "Gorras" },
  { nombre: "Dad Hat Beige", precio: "42.00", categoria: "Gorras" },
  { nombre: "Plana Azul", precio: "49.90", categoria: "Gorras" },
  { nombre: "Deportiva Blanca", precio: "35.00", categoria: "Gorras" },
  { nombre: "Llavero de Gorra", precio: "12.00", categoria: "Accesorios" },
  { nombre: "Pin Metálico", precio: "8.50", categoria: "Accesorios" },
];

const variantes = [
  { color: "Negro", stock: 10 },
  { color: "Blanco", stock: 5 },
];

async function main() {
  const categoriasPorNombre = {};

  for (const categoria of categorias) {
    const registro = await prisma.categoria.upsert({
      where: { nombre: categoria.nombre },
      update: {},
      create: { nombre: categoria.nombre },
    });
    categoriasPorNombre[categoria.nombre] = registro;
  }

  for (const producto of productos) {
    const categoria = categoriasPorNombre[producto.categoria];

    let registro = await prisma.producto.findFirst({
      where: { nombre: producto.nombre },
    });

    if (registro) {
      registro = await prisma.producto.update({
        where: { id: registro.id },
        data: {
          precio: producto.precio,
          categoriaId: categoria.id,
        },
      });
    } else {
      registro = await prisma.producto.create({
        data: {
          nombre: producto.nombre,
          precio: producto.precio,
          categoriaId: categoria.id,
        },
      });
    }

    for (const variante of variantes) {
      const varianteExistente = await prisma.variante.findFirst({
        where: { productoId: registro.id, color: variante.color },
      });

      if (varianteExistente) {
        await prisma.variante.update({
          where: { id: varianteExistente.id },
          data: { stock: variante.stock },
        });
      } else {
        await prisma.variante.create({
          data: {
            color: variante.color,
            stock: variante.stock,
            productoId: registro.id,
          },
        });
      }
    }
  }
}

main()
  .then(() => {
    console.log("Seed completado.");
  })
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
