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

let adminToken = "";
let clienteToken = "";
let productoId = null;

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

if (fallos > 0) {
  process.exitCode = 1;
}
