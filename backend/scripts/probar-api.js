import "dotenv/config";

const BASE_URL = "http://localhost:3000";

async function pedir(path, options = {}) {
  const response = await fetch(`${BASE_URL}${path}`, options);
  let body = null;
  const text = await response.text();
  if (text) {
    try {
      body = JSON.parse(text);
    } catch {
      body = text;
    }
  }
  return { status: response.status, body };
}

let fallos = 0;

async function probar(nombre, fn) {
  try {
    const ok = await fn();
    if (ok) {
      console.log(`✅ ${nombre}`);
    } else {
      console.log(`❌ ${nombre}`);
      fallos += 1;
    }
  } catch (error) {
    console.log(`❌ ${nombre}: ${error.message}`);
    fallos += 1;
  }
}

function aCentimos(valor) {
  const [enteros = "0", decimales = ""] = String(valor).split(".");
  return Number(enteros) * 100 + Number((decimales + "00").slice(0, 2));
}

let adminToken = "";
let clienteToken = "";
let productoId = null;
let productoPedido = null;
let variantePedido = null;
let stockInicial = 0;
let cantidadPedido = 1;
let pedidoId = null;
let reclamoId = null;

await probar("POST /api/auth/login admin devuelve 200 y token", async () => {
  const { status, body } = await pedir("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: "admin@tienda.com",
      password: process.env.ADMIN_PASSWORD,
    }),
  });

  adminToken = body?.token ?? "";
  return status === 200 && typeof adminToken === "string" && adminToken.length > 0;
});

await probar("GET /api/health devuelve 200 con { ok: true }", async () => {
  const { status, body } = await pedir("/api/health");

  return status === 200 && body?.ok === true;
});

await probar("POST /api/auth/register con password débil devuelve 400", async () => {
  const { status } = await pedir("/api/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      nombre: "Usuario Débil",
      email: `debil-${Date.now()}@test.com`,
      password: "123",
    }),
  });

  return status === 400;
});

await probar("POST /api/auth/login con credenciales incorrectas devuelve 401 genérico", async () => {
  const noExiste = await pedir("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: `inexistente-${Date.now()}@test.com`,
      password: "Clave1234",
    }),
  });

  const passwordIncorrecta = await pedir("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: "admin@tienda.com",
      password: "PasswordIncorrecta123",
    }),
  });

  return (
    noExiste.status === 401 &&
    noExiste.body?.error === "Credenciales inválidas" &&
    passwordIncorrecta.status === 401 &&
    passwordIncorrecta.body?.error === "Credenciales inválidas"
  );
});

await probar("POST /api/productos sin token devuelve 401", async () => {
  const { status } = await pedir("/api/productos", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ nombre: "Sin token", precio: 10 }),
  });

  return status === 401;
});

await probar("POST /api/productos con usuario cliente devuelve 403", async () => {
  const email = `cliente-${Date.now()}@test.com`;
  const password = "test1234";

  const registro = await pedir("/api/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ nombre: "Cliente Prueba", email, password }),
  });

  if (registro.status !== 201) {
    return false;
  }

  const login = await pedir("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  clienteToken = login.body?.token ?? "";
  if (login.status !== 200 || !clienteToken) {
    return false;
  }

  const { status } = await pedir("/api/productos", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${clienteToken}`,
    },
    body: JSON.stringify({ nombre: "Gorra no autorizada", precio: 20 }),
  });

  return status === 403;
});

await probar("POST /api/productos con precio negativo devuelve 400", async () => {
  const { status } = await pedir("/api/productos", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${adminToken}`,
    },
    body: JSON.stringify({
      nombre: "Gorra precio inválido",
      precio: -10,
      categoriaId: 1,
    }),
  });

  return status === 400;
});

await probar("POST /api/productos con admin devuelve 201 o 200", async () => {
  const { status, body } = await pedir("/api/productos", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${adminToken}`,
    },
    body: JSON.stringify({
      nombre: "Gorra de prueba",
      precio: 30,
      categoriaId: 1,
    }),
  });

  productoId = body?.producto?.id ?? body?.id ?? null;
  return (status === 201 || status === 200) && productoId !== null;
});

await probar("GET /api/productos devuelve 200 con data y meta", async () => {
  const { status, body } = await pedir("/api/productos");

  return (
    status === 200 &&
    Array.isArray(body?.data) &&
    body?.meta !== undefined &&
    body?.meta !== null
  );
});

await probar("DELETE /api/productos/:id con admin devuelve 200 o 204", async () => {
  if (productoId === null) {
    return false;
  }

  const { status } = await pedir(`/api/productos/${productoId}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${adminToken}` },
  });

  return status === 200 || status === 204;
});

await probar("GET /api/productos obtiene una variante disponible para pedidos", async () => {
  const { status, body } = await pedir("/api/productos?limit=50");

  if (status !== 200 || !Array.isArray(body?.data)) {
    return false;
  }

  for (const producto of body.data) {
    const variante = (producto.variantes ?? []).find(
      (item) => item.stock >= 1 && item.stock <= 20
    );

    if (variante) {
      productoPedido = producto;
      variantePedido = variante;
      stockInicial = variante.stock;
      cantidadPedido = stockInicial >= 2 ? 2 : 1;
      return true;
    }
  }

  return false;
});

await probar("POST /api/pedidos sin token devuelve 401", async () => {
  if (!variantePedido) {
    return false;
  }

  const { status } = await pedir("/api/pedidos", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      items: [{ varianteId: variantePedido.id, cantidad: cantidadPedido }],
      envio: {
        nombre: "Cliente Prueba",
        telefono: "999888777",
        direccion: "Av. Prueba 123",
        ciudad: "Lima",
      },
    }),
  });

  return status === 401;
});

await probar("POST /api/pedidos con metodoPago inválido devuelve 400", async () => {
  if (!variantePedido || !clienteToken) {
    return false;
  }

  const { status } = await pedir("/api/pedidos", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${clienteToken}`,
    },
    body: JSON.stringify({
      items: [{ varianteId: variantePedido.id, cantidad: 1 }],
      metodoPago: "efectivo",
      envio: {
        nombre: "Cliente Prueba",
        telefono: "999888777",
        direccion: "Av. Prueba 123",
        ciudad: "Lima",
      },
    }),
  });

  return status === 400;
});

await probar("POST /api/pedidos con items válidos devuelve 201 y total de la base de datos", async () => {
  if (!variantePedido || !clienteToken) {
    return false;
  }

  const { status, body } = await pedir("/api/pedidos", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${clienteToken}`,
    },
    body: JSON.stringify({
      items: [{ varianteId: variantePedido.id, cantidad: cantidadPedido }],
      metodoPago: "yape",
      envio: {
        nombre: "Cliente Prueba",
        telefono: "999888777",
        direccion: "Av. Prueba 123",
        ciudad: "Lima",
        notas: "Pedido de prueba automática",
      },
    }),
  });

  pedidoId = body?.pedido?.id ?? null;

  const totalEsperado =
    aCentimos(productoPedido.precio) * cantidadPedido;
  const totalRecibido = aCentimos(body?.pedido?.total);
  const detalle = body?.pedido?.detalles?.[0];

  return (
    status === 201 &&
    pedidoId !== null &&
    totalRecibido === totalEsperado &&
    aCentimos(body?.pedido?.subtotal) === totalEsperado &&
    aCentimos(body?.pedido?.descuento) === 0 &&
    body?.pedido?.estado === "pendiente" &&
    body?.pedido?.metodoPago === "yape" &&
    body?.pedido?.detalles?.length === 1 &&
    detalle?.varianteId === variantePedido.id &&
    aCentimos(detalle?.precio) === aCentimos(productoPedido.precio)
  );
});

await probar("POST /api/pedidos con stock excesivo devuelve 400", async () => {
  if (!variantePedido || !clienteToken) {
    return false;
  }

  const cantidadExcesiva = stockInicial;
  const { status, body } = await pedir("/api/pedidos", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${clienteToken}`,
    },
    body: JSON.stringify({
      items: [{ varianteId: variantePedido.id, cantidad: cantidadExcesiva }],
      envio: {
        nombre: "Cliente Prueba",
        telefono: "999888777",
        direccion: "Av. Prueba 123",
        ciudad: "Lima",
      },
    }),
  });

  return status === 400 && typeof body?.error === "string";
});

await probar("POST /api/cupones/validar con cupón inválido devuelve 404 genérico", async () => {
  const { status, body } = await pedir("/api/cupones/validar", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ codigo: `NOEXISTE-${Date.now()}` }),
  });

  return status === 404 && body?.error === "Cupón no válido";
});

await probar("Un cliente viendo el pedido de otro devuelve 404", async () => {
  if (pedidoId === null) {
    return false;
  }

  const email = `otro-cliente-${Date.now()}@test.com`;
  const password = "test1234";

  const registro = await pedir("/api/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      nombre: "Otro Cliente Prueba",
      email,
      password,
    }),
  });

  if (registro.status !== 201) {
    return false;
  }

  const login = await pedir("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  const otroToken = login.body?.token ?? "";
  if (login.status !== 200 || !otroToken) {
    return false;
  }

  const { status } = await pedir(`/api/pedidos/${pedidoId}`, {
    headers: { Authorization: `Bearer ${otroToken}` },
  });

  return status === 404;
});

await probar("PATCH /api/pedidos/:id/estado como cliente devuelve 403", async () => {
  if (pedidoId === null || !clienteToken) {
    return false;
  }

  const { status } = await pedir(`/api/pedidos/${pedidoId}/estado`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${clienteToken}`,
    },
    body: JSON.stringify({ estado: "pagado" }),
  });

  return status === 403;
});

await probar("PATCH /api/pedidos/:id/estado admin cancela el pedido de prueba", async () => {
  if (pedidoId === null || !adminToken) {
    return false;
  }

  const { status, body } = await pedir(`/api/pedidos/${pedidoId}/estado`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${adminToken}`,
    },
    body: JSON.stringify({ estado: "cancelado" }),
  });

  return status === 200 && body?.pedido?.estado === "cancelado";
});

await probar("POST /api/reclamos con datos inválidos devuelve 400", async () => {
  const { status, body } = await pedir("/api/reclamos", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      tipo: "otro",
      nombre: "A",
      email: "correo-invalido",
    }),
  });

  return status === 400 && body?.error === "Datos de entrada inválidos";
});

await probar("POST /api/reclamos válido devuelve 201 con número de hoja LR-000000", async () => {
  const { status, body } = await pedir("/api/reclamos", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      tipo: "reclamo",
      nombre: "  Cliente Prueba  ",
      documento: "12345678",
      telefono: "999 888 777",
      email: "cliente.reclamo@test.com",
      direccion: "Av. Prueba 123, Lima",
      bienContratado: "Gorra de prueba",
      monto: 45.9,
      detalle: "El producto llegó con una observación en la costura.",
      pedidoDeseado: "Solicito el cambio por una unidad nueva.",
    }),
  });

  reclamoId = body?.reclamo?.id ?? null;
  const numeroEsperado =
    reclamoId !== null ? `LR-${String(reclamoId).padStart(6, "0")}` : "";

  return (
    status === 201 &&
    reclamoId !== null &&
    body?.numeroHoja === numeroEsperado &&
    body?.reclamo?.numeroHoja === numeroEsperado &&
    body?.reclamo?.estado === "pendiente" &&
    body?.reclamo?.tipo === "reclamo" &&
    body?.reclamo?.nombre === "Cliente Prueba" &&
    Number(body?.reclamo?.monto) === 45.9
  );
});

await probar("GET /api/reclamos sin token devuelve 401", async () => {
  const { status } = await pedir("/api/reclamos");
  return status === 401;
});

await probar("GET /api/reclamos con admin devuelve 200 con data y meta", async () => {
  const { status, body } = await pedir("/api/reclamos?page=1&limit=10", {
    headers: { Authorization: `Bearer ${adminToken}` },
  });

  return (
    status === 200 &&
    Array.isArray(body?.data) &&
    typeof body?.meta?.total === "number" &&
    body.meta.page === 1
  );
});

await probar("PATCH /api/reclamos/:id con admin registra respuesta y marca atendido", async () => {
  if (reclamoId === null) {
    return false;
  }

  const { status, body } = await pedir(`/api/reclamos/${reclamoId}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${adminToken}`,
    },
    body: JSON.stringify({
      respuesta: "Hemos coordinado el cambio de la unidad por WhatsApp.",
    }),
  });

  return (
    status === 200 &&
    body?.reclamo?.estado === "atendido" &&
    body?.reclamo?.respuesta ===
      "Hemos coordinado el cambio de la unidad por WhatsApp." &&
    typeof body?.reclamo?.fechaRespuesta === "string"
  );
});

if (fallos > 0) {
  process.exitCode = 1;
}
