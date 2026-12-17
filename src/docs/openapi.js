const openapi = {
  openapi: "3.0.3",
  info: {
    title: "Tienda de Gorras API",
    version: "1.0.0",
    description:
      "API REST para autenticación de usuarios y gestión de productos de una tienda de gorras.",
  },
  servers: [
    {
      url: "http://localhost:3000",
      description: "Servidor local",
    },
  ],
  tags: [
    { name: "Auth", description: "Registro, inicio de sesión y perfil" },
    { name: "Productos", description: "Consulta y administración de productos" },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
      },
    },
    schemas: {
      Error: {
        type: "object",
        properties: {
          error: { type: "string", example: "Credenciales inválidas" },
        },
        required: ["error"],
      },
      Usuario: {
        type: "object",
        properties: {
          id: { type: "integer", example: 1 },
          nombre: { type: "string", example: "Ana Pérez" },
          email: { type: "string", format: "email", example: "ana@example.com" },
          rol: { type: "string", example: "cliente", enum: ["cliente", "admin"] },
        },
        required: ["id", "nombre", "email", "rol"],
      },
      RegistroRequest: {
        type: "object",
        required: ["nombre", "email", "password"],
        properties: {
          nombre: { type: "string", example: "Ana Pérez" },
          email: { type: "string", format: "email", example: "ana@example.com" },
          password: {
            type: "string",
            minLength: 6,
            example: "secret123",
          },
        },
      },
      LoginRequest: {
        type: "object",
        required: ["email", "password"],
        properties: {
          email: { type: "string", format: "email", example: "admin@tienda.com" },
          password: { type: "string", example: "tu_password" },
        },
      },
      LoginResponse: {
        type: "object",
        properties: {
          token: { type: "string", example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." },
        },
        required: ["token"],
      },
      Variante: {
        type: "object",
        properties: {
          id: { type: "integer", example: 1 },
          color: { type: "string", example: "Negro" },
          talla: { type: "string", nullable: true, example: "M" },
          stock: { type: "integer", example: 10 },
          productoId: { type: "integer", example: 1 },
        },
        required: ["id", "color", "stock", "productoId"],
      },
      Categoria: {
        type: "object",
        properties: {
          id: { type: "integer", example: 1 },
          nombre: { type: "string", example: "Gorras" },
        },
        required: ["id", "nombre"],
      },
      Producto: {
        type: "object",
        properties: {
          id: { type: "integer", example: 1 },
          nombre: { type: "string", example: "Gorra Snapback Negra" },
          descripcion: { type: "string", nullable: true, example: "Gorra ajustable" },
          precio: { type: "number", example: 45.9 },
          imagen: { type: "string", nullable: true, example: "https://example.com/gorra.jpg" },
          activo: { type: "boolean", example: true },
          categoriaId: { type: "integer", nullable: true, example: 1 },
          categoria: { $ref: "#/components/schemas/Categoria" },
          variantes: {
            type: "array",
            items: { $ref: "#/components/schemas/Variante" },
          },
        },
        required: ["id", "nombre", "precio", "activo"],
      },
      VarianteInput: {
        type: "object",
        required: ["color"],
        properties: {
          color: { type: "string", example: "Negro" },
          talla: { type: "string", nullable: true, example: "M" },
          stock: { type: "integer", minimum: 0, example: 10 },
        },
      },
      ProductoInput: {
        type: "object",
        required: ["nombre", "precio"],
        properties: {
          nombre: { type: "string", example: "Gorra de prueba" },
          descripcion: { type: "string", nullable: true, example: "Descripción" },
          precio: { type: "number", minimum: 0, example: 30 },
          imagen: { type: "string", nullable: true, example: "https://example.com/gorra.jpg" },
          activo: { type: "boolean", example: true },
          categoriaId: { type: "integer", nullable: true, example: 1 },
          variantes: {
            type: "array",
            items: { $ref: "#/components/schemas/VarianteInput" },
          },
        },
      },
      ProductoUpdate: {
        type: "object",
        properties: {
          nombre: { type: "string", example: "Gorra actualizada" },
          descripcion: { type: "string", nullable: true, example: "Nueva descripción" },
          precio: { type: "number", minimum: 0, example: 29.9 },
          imagen: { type: "string", nullable: true, example: "https://example.com/gorra.jpg" },
          activo: { type: "boolean", example: true },
          categoriaId: { type: "integer", nullable: true, example: 1 },
        },
      },
      ProductosListResponse: {
        type: "object",
        properties: {
          data: {
            type: "array",
            items: { $ref: "#/components/schemas/Producto" },
          },
          meta: {
            type: "object",
            properties: {
              page: { type: "integer", example: 1 },
              limit: { type: "integer", example: 12 },
              total: { type: "integer", example: 7 },
            },
            required: ["page", "limit", "total"],
          },
        },
        required: ["data", "meta"],
      },
      ProductoResponse: {
        type: "object",
        properties: {
          producto: { $ref: "#/components/schemas/Producto" },
        },
        required: ["producto"],
      },
    },
  },
  paths: {
    "/api/auth/register": {
      post: {
        tags: ["Auth"],
        summary: "Registrar un usuario cliente",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/RegistroRequest" },
            },
          },
        },
        responses: {
          201: {
            description: "Usuario creado",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    usuario: { $ref: "#/components/schemas/Usuario" },
                  },
                },
              },
            },
          },
          400: {
            description: "Datos de registro inválidos",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/Error" } },
            },
          },
          409: {
            description: "El email ya está registrado",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/Error" } },
            },
          },
        },
      },
    },
    "/api/auth/login": {
      post: {
        tags: ["Auth"],
        summary: "Iniciar sesión y obtener un JWT",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/LoginRequest" },
            },
          },
        },
        responses: {
          200: {
            description: "Token JWT generado",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/LoginResponse" },
              },
            },
          },
          400: {
            description: "Faltan email o contraseña",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/Error" } },
            },
          },
          401: {
            description: "Credenciales incorrectas",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/Error" } },
            },
          },
        },
      },
    },
    "/api/auth/perfil": {
      get: {
        tags: ["Auth"],
        summary: "Obtener el perfil del usuario autenticado",
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: "Datos del usuario sin contraseña",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    usuario: { $ref: "#/components/schemas/Usuario" },
                  },
                },
              },
            },
          },
          401: {
            description: "Token faltante, inválido o expirado",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/Error" } },
            },
          },
          404: {
            description: "Usuario no encontrado",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/Error" } },
            },
          },
        },
      },
    },
    "/api/productos": {
      get: {
        tags: ["Productos"],
        summary: "Listar productos activos con paginación y filtros",
        parameters: [
          {
            name: "page",
            in: "query",
            required: false,
            schema: { type: "integer", minimum: 1, default: 1 },
            description: "Número de página",
          },
          {
            name: "limit",
            in: "query",
            required: false,
            schema: { type: "integer", minimum: 1, maximum: 50, default: 12 },
            description: "Cantidad de productos por página (máximo 50)",
          },
          {
            name: "categoriaId",
            in: "query",
            required: false,
            schema: { type: "integer", example: 1 },
            description: "Filtrar por ID de categoría",
          },
          {
            name: "nombre",
            in: "query",
            required: false,
            schema: { type: "string", example: "gorra" },
            description: "Filtrar por nombre (contiene, sin distinguir mayúsculas)",
          },
        ],
        responses: {
          200: {
            description: "Listado paginado de productos",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ProductosListResponse" },
              },
            },
          },
          400: {
            description: "Parámetro categoriaId inválido",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/Error" } },
            },
          },
        },
      },
      post: {
        tags: ["Productos"],
        summary: "Crear un producto (solo admin)",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/ProductoInput" },
            },
          },
        },
        responses: {
          201: {
            description: "Producto creado",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ProductoResponse" },
              },
            },
          },
          400: {
            description: "Datos inválidos o categoría inexistente",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/Error" } },
            },
          },
          401: {
            description: "Token faltante, inválido o expirado",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/Error" } },
            },
          },
          403: {
            description: "El usuario no tiene rol admin",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/Error" } },
            },
          },
        },
      },
    },
    "/api/productos/{id}": {
      get: {
        tags: ["Productos"],
        summary: "Obtener un producto activo por ID",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "integer", minimum: 1 },
            description: "ID del producto",
          },
        ],
        responses: {
          200: {
            description: "Producto encontrado",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ProductoResponse" },
              },
            },
          },
          400: {
            description: "ID inválido",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/Error" } },
            },
          },
          404: {
            description: "Producto no encontrado",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/Error" } },
            },
          },
        },
      },
      put: {
        tags: ["Productos"],
        summary: "Actualizar un producto (solo admin)",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "integer", minimum: 1 },
            description: "ID del producto",
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/ProductoUpdate" },
            },
          },
        },
        responses: {
          200: {
            description: "Producto actualizado",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ProductoResponse" },
              },
            },
          },
          400: {
            description: "Datos inválidos o categoría inexistente",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/Error" } },
            },
          },
          401: {
            description: "Token faltante, inválido o expirado",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/Error" } },
            },
          },
          403: {
            description: "El usuario no tiene rol admin",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/Error" } },
            },
          },
          404: {
            description: "Producto no encontrado",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/Error" } },
            },
          },
        },
      },
      delete: {
        tags: ["Productos"],
        summary: "Desactivar un producto (borrado lógico, solo admin)",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "integer", minimum: 1 },
            description: "ID del producto",
          },
        ],
        responses: {
          200: {
            description: "Producto desactivado",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    message: { type: "string", example: "Producto desactivado" },
                    producto: { $ref: "#/components/schemas/Producto" },
                  },
                },
              },
            },
          },
          400: {
            description: "ID inválido",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/Error" } },
            },
          },
          401: {
            description: "Token faltante, inválido o expirado",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/Error" } },
            },
          },
          403: {
            description: "El usuario no tiene rol admin",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/Error" } },
            },
          },
          404: {
            description: "Producto no encontrado",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/Error" } },
            },
          },
        },
      },
    },
  },
};

export default openapi;
