import prisma from "../src/lib/prisma.js";

const categorias = [
  { nombre: "Gorras" },
  { nombre: "Accesorios" },
];

const productos = [
  { nombre: "Colección Snapback Urbana", descripcion: "Selección de gorras snapback con diseños urbanos y colores llamativos.", precio: "49.90", imagen: "/catalogo/gorra-01.jpeg" },
  { nombre: "Gorras Streetwear MLB", descripcion: "Estilo clásico, bordado destacado y acabados ideales para uso diario.", precio: "45.90", imagen: "/catalogo/gorra-02.jpeg" },
  { nombre: "Selección Urbana Edición Especial", descripcion: "Combinación de modelos planos y deportivas con diseños exclusivos.", precio: "59.90", imagen: "/catalogo/gorra-03.jpeg" },
  { nombre: "Pack Snapback Deportivo", descripcion: "Gorras deportivas de ajuste cómodo y terminaciones premium.", precio: "49.90", imagen: "/catalogo/gorra-04.jpeg" },
  { nombre: "Gorras Trucker Favoritas", descripcion: "Estilo urbano con malla posterior y bordados modernos.", precio: "39.90", imagen: "/catalogo/gorra-05.jpeg" },
  { nombre: "Snapback Color Premium", descripcion: "Diseños llamativos y variedad de tonos para completar tu outfit.", precio: "44.90", imagen: "/catalogo/gorra-06.jpeg" },
  { nombre: "Colección Street Lucky", descripcion: "Modelos casuales, deportivos y unisex para toda ocasión.", precio: "42.90", imagen: "/catalogo/gorra-07.jpeg" },
  { nombre: "Gorras Urbanas de Marca", descripcion: "Selección de gorras modernas inspiradas en el streetwear.", precio: "54.90", imagen: "/catalogo/gorra-08.jpeg" },
  { nombre: "Trucker Tricolor", descripcion: "Gorras trucker cómodas con combinaciones de color versátiles.", precio: "39.90", imagen: "/catalogo/gorra-09.jpeg" },
  { nombre: "Selección Casual Embroidered", descripcion: "Gorras bordadas con detalles llamativos y estilo personalizado.", precio: "46.90", imagen: "/catalogo/gorra-10.jpeg" },
  { nombre: "Gorras Premium Planas", descripcion: "Modelos con visera plana y bordados de alto impacto visual.", precio: "55.90", imagen: "/catalogo/gorra-11.jpeg" },
  { nombre: "Colección Color & Estilo", descripcion: "Diseños deportivos y casuales en una amplia gama de colores.", precio: "43.90", imagen: "/catalogo/gorra-12.jpeg" },
  { nombre: "Gorras Trucker Personalizadas", descripcion: "Modelos con malla, bordado y patch para un look diferente.", precio: "41.90", imagen: "/catalogo/gorra-13.jpeg" },
  { nombre: "Snapback Edición Plana", descripcion: "Gorras de visera plana con gráficos urbanos y deportivos.", precio: "49.90", imagen: "/catalogo/gorra-14.jpeg" },
  { nombre: "Pack Deportivo Trucker", descripcion: "Selección deportiva ideal para calles, viajes y reuniones.", precio: "44.90", imagen: "/catalogo/gorra-15.jpeg" },
  { nombre: "Gorras Red Bull & Motorsport", descripcion: "Estilo motorsport con colores y diseños para amantes del automovilismo.", precio: "47.90", imagen: "/catalogo/gorra-16.jpeg" },
  { nombre: "Selección Motorsport Premium", descripcion: "Modelos inspirados en equipos, carreras y cultura deportiva.", precio: "52.90", imagen: "/catalogo/gorra-17.jpeg" },
  { nombre: "Gorras Fox & Alpinestars", descripcion: "Diseño outdoor y deportivo con acabados resistentes.", precio: "48.90", imagen: "/catalogo/gorra-18.jpeg" },
  { nombre: "Colección Urbana 2K26", descripcion: "Nueva selección con gorras planas, trucker y detalles exclusivos.", precio: "50.90", imagen: "/catalogo/gorra-19.jpeg" },
];

const variantes = [
  { color: "Negro", stock: 10 },
  { color: "Blanco", stock: 5 },
];

async function main() {
  await prisma.producto.updateMany({
    data: { activo: false },
  });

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
    const categoria = categoriasPorNombre[producto.categoria ?? "Gorras"];

    let registro = await prisma.producto.findFirst({
      where: { nombre: producto.nombre },
    });

    if (registro) {
      registro = await prisma.producto.update({
        where: { id: registro.id },
        data: {
          precio: producto.precio,
          descripcion: producto.descripcion,
          imagen: producto.imagen,
          activo: true,
          categoriaId: categoria.id,
        },
      });
    } else {
      registro = await prisma.producto.create({
        data: {
          nombre: producto.nombre,
          precio: producto.precio,
          descripcion: producto.descripcion,
          imagen: producto.imagen,
          activo: true,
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

  await prisma.cupon.upsert({
    where: { codigo: "BIENVENIDO10" },
    update: {},
    create: { codigo: "BIENVENIDO10", descuento: 10, activo: true },
  });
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
