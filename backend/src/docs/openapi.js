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
    { name: "Pedidos", description: "Creación y gestión de pedidos" },
    { name: "Cupones", description: "Validación y administración de cupones" },
    { name: "Categorías", description: "Gestión de categorías de productos" },
    { name: "Admin", description: "Resumen y herramientas del panel administrativo" },
    { name: "Reclamos", description: "Libro de reclamaciones: registro público y gestión administrativa" },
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
      EstadoPedido: {
        type: "string",
        enum: ["pendiente", "pagado", "enviado", "entregado", "cancelado"],
        example: "pendiente",
      },
      MetodoPago: {
        type: "string",
        enum: ["yape", "plin", "transferencia", "contra_entrega"],
        example: "yape",
      },
      DetallePedido: {
        type: "object",
        properties: {
          id: { type: "integer", example: 1 },
          cantidad: { type: "integer", example: 2 },
          precio: { type: "string", example: "45.90" },
          pedidoId: { type: "integer", example: 1 },
          productoId: { type: "integer", example: 1 },
          varianteId: { type: "integer", example: 1 },
          producto: { $ref: "#/components/schemas/Producto" },
          variante: { $ref: "#/components/schemas/Variante" },
        },
        required: ["id", "cantidad", "precio", "pedidoId", "productoId", "varianteId"],
      },
      Pedido: {
        type: "object",
        properties: {
          id: { type: "integer", example: 1 },
          fecha: { type: "string", format: "date-time" },
          estado: { $ref: "#/components/schemas/EstadoPedido" },
          metodoPago: { $ref: "#/components/schemas/MetodoPago" },
          nombreContacto: { type: "string", example: "Ana Pérez" },
          telefono: { type: "string", example: "999888777" },
          direccion: { type: "string", example: "Av. Principal 123" },
          ciudad: { type: "string", example: "Lima" },
          notas: { type: "string", nullable: true, example: "Entregar por la tarde" },
          subtotal: { type: "string", example: "91.80" },
          descuento: { type: "string", example: "9.18" },
          total: { type: "string", example: "82.62" },
          usuarioId: { type: "integer", example: 2 },
          cuponId: { type: "integer", nullable: true, example: 1 },
          usuario: { $ref: "#/components/schemas/Usuario" },
          cupon: {
            type: "object",
            nullable: true,
            allOf: [{ $ref: "#/components/schemas/Cupon" }],
          },
          detalles: {
            type: "array",
            items: { $ref: "#/components/schemas/DetallePedido" },
          },
        },
        required: [
          "id",
          "fecha",
          "estado",
          "metodoPago",
          "nombreContacto",
          "telefono",
          "direccion",
          "ciudad",
          "subtotal",
          "descuento",
          "total",
          "usuarioId",
          "detalles",
        ],
      },
      EnvioInput: {
        type: "object",
        required: ["nombre", "telefono", "direccion", "ciudad"],
        properties: {
          nombre: { type: "string", minLength: 2, maxLength: 120, example: "Ana Pérez" },
          telefono: { type: "string", minLength: 6, maxLength: 30, example: "999888777" },
          direccion: { type: "string", minLength: 5, maxLength: 250, example: "Av. Principal 123" },
          ciudad: { type: "string", minLength: 2, maxLength: 120, example: "Lima" },
          notas: { type: "string", maxLength: 500, nullable: true, example: "Entregar por la tarde" },
        },
      },
      ItemPedidoInput: {
        type: "object",
        required: ["varianteId", "cantidad"],
        properties: {
          varianteId: { type: "integer", minimum: 1, example: 1 },
          cantidad: { type: "integer", minimum: 1, maximum: 20, example: 2 },
        },
      },
      PedidoInput: {
        type: "object",
        required: ["items", "envio"],
        properties: {
          items: {
            type: "array",
            minItems: 1,
            maxItems: 30,
            items: { $ref: "#/components/schemas/ItemPedidoInput" },
          },
          cuponCodigo: { type: "string", maxLength: 50, example: "BIENVENIDO10" },
          envio: { $ref: "#/components/schemas/EnvioInput" },
          metodoPago: {
            $ref: "#/components/schemas/MetodoPago",
            description: "Método de pago elegido. Por defecto yape.",
          },
        },
      },
      ActualizarEstadoPedidoInput: {
        type: "object",
        required: ["estado"],
        properties: {
          estado: { $ref: "#/components/schemas/EstadoPedido" },
        },
      },
      PedidoResponse: {
        type: "object",
        properties: {
          pedido: { $ref: "#/components/schemas/Pedido" },
        },
        required: ["pedido"],
      },
      PedidosListResponse: {
        type: "object",
        properties: {
          data: {
            type: "array",
            items: { $ref: "#/components/schemas/Pedido" },
          },
          meta: {
            type: "object",
            properties: {
              page: { type: "integer", example: 1 },
              limit: { type: "integer", example: 10 },
              total: { type: "integer", example: 1 },
            },
            required: ["page", "limit", "total"],
          },
        },
        required: ["data", "meta"],
      },
      Cupon: {
        type: "object",
        properties: {
          id: { type: "integer", example: 1 },
          codigo: { type: "string", example: "BIENVENIDO10" },
          descuento: { type: "integer", example: 10 },
          activo: { type: "boolean", example: true },
        },
        required: ["id", "codigo", "descuento", "activo"],
      },
      CuponInput: {
        type: "object",
        required: ["codigo", "descuento"],
        properties: {
          codigo: { type: "string", minLength: 3, maxLength: 50, example: "BIENVENIDO10" },
          descuento: { type: "integer", minimum: 1, maximum: 90, example: 10 },
          activo: { type: "boolean", example: true },
        },
      },
      CuponUpdate: {
        type: "object",
        required: ["activo"],
        properties: {
          activo: { type: "boolean", example: false },
        },
      },
      ValidarCuponInput: {
        type: "object",
        required: ["codigo"],
        properties: {
          codigo: { type: "string", maxLength: 50, example: "BIENVENIDO10" },
        },
      },
      ValidarCuponResponse: {
        type: "object",
        properties: {
          codigo: { type: "string", example: "BIENVENIDO10" },
          descuento: { type: "integer", example: 10 },
        },
        required: ["codigo", "descuento"],
      },
      CuponResponse: {
        type: "object",
        properties: {
          cupon: { $ref: "#/components/schemas/Cupon" },
        },
        required: ["cupon"],
      },
      CuponesListResponse: {
        type: "object",
        properties: {
          data: {
            type: "array",
            items: { $ref: "#/components/schemas/Cupon" },
          },
        },
        required: ["data"],
      },
      CategoriaInput: {
        type: "object",
        required: ["nombre"],
        properties: {
          nombre: { type: "string", minLength: 2, maxLength: 80, example: "Gorras" },
        },
      },
      CategoriaResponse: {
        type: "object",
        properties: {
          categoria: { $ref: "#/components/schemas/Categoria" },
        },
        required: ["categoria"],
      },
      CategoriasListResponse: {
        type: "object",
        properties: {
          data: {
            type: "array",
            items: { $ref: "#/components/schemas/Categoria" },
          },
        },
        required: ["data"],
      },
      VarianteUpdate: {
        type: "object",
        properties: {
          color: { type: "string", maxLength: 80, example: "Negro" },
          talla: { type: "string", nullable: true, maxLength: 40, example: "M" },
          stock: { type: "integer", minimum: 0, example: 12 },
        },
      },
      VarianteResponse: {
        type: "object",
        properties: {
          variante: { $ref: "#/components/schemas/Variante" },
        },
        required: ["variante"],
      },
      UploadFirmaResponse: {
        type: "object",
        properties: {
          cloudName: { type: "string", example: "mi-cloud" },
          apiKey: { type: "string", example: "123456789012345" },
          timestamp: { type: "integer", example: 1760000000 },
          signature: { type: "string", example: "firma-hmac-sha1" },
          folder: { type: "string", example: "tienda-gorras/productos" },
        },
        required: ["cloudName", "apiKey", "timestamp", "signature", "folder"],
      },
      ResumenAdmin: {
        type: "object",
        properties: {
          resumen: {
            type: "object",
            properties: {
              pedidosPorEstado: {
                type: "object",
                properties: {
                  pendiente: { type: "integer", example: 2 },
                  pagado: { type: "integer", example: 1 },
                  enviado: { type: "integer", example: 0 },
                  entregado: { type: "integer", example: 3 },
                  cancelado: { type: "integer", example: 1 },
                },
              },
              totalPedidos: { type: "integer", example: 7 },
              ventasTotales: { type: "string", example: "425.60" },
              productosActivos: { type: "integer", example: 18 },
              stockBajo: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    id: { type: "integer", example: 3 },
                    color: { type: "string", example: "Negro" },
                    talla: { type: "string", nullable: true, example: "M" },
                    stock: { type: "integer", example: 2 },
                    producto: {
                      type: "object",
                      properties: {
                        id: { type: "integer", example: 1 },
                        nombre: { type: "string", example: "Gorra Snapback" },
                      },
                    },
                  },
                },
              },
            },
          },
        },
        required: ["resumen"],
      },
      TipoReclamo: {
        type: "string",
        enum: ["reclamo", "queja"],
        example: "reclamo",
      },
      EstadoReclamo: {
        type: "string",
        enum: ["pendiente", "atendido"],
        example: "pendiente",
      },
      Reclamo: {
        type: "object",
        properties: {
          id: { type: "integer", example: 123 },
          numeroHoja: { type: "string", example: "LR-000123" },
          fecha: { type: "string", format: "date-time" },
          tipo: { $ref: "#/components/schemas/TipoReclamo" },
          nombre: { type: "string", example: "Ana Pérez" },
          documento: { type: "string", example: "12345678" },
          telefono: { type: "string", example: "999888777" },
          email: { type: "string", format: "email", example: "ana@example.com" },
          direccion: { type: "string", example: "Av. Principal 123, Lima" },
          bienContratado: { type: "string", example: "Gorra Snapback Negra" },
          monto: { type: "string", nullable: true, example: "45.90" },
          detalle: { type: "string", example: "El producto llegó con una costura abierta." },
          pedidoDeseado: { type: "string", example: "Solicito el cambio por otra unidad." },
          estado: { $ref: "#/components/schemas/EstadoReclamo" },
          respuesta: { type: "string", nullable: true, example: "Hemos coordinado el cambio." },
          fechaRespuesta: { type: "string", format: "date-time", nullable: true },
        },
        required: [
          "id",
          "numeroHoja",
          "fecha",
          "tipo",
          "nombre",
          "documento",
          "telefono",
          "email",
          "direccion",
          "bienContratado",
          "monto",
          "detalle",
          "pedidoDeseado",
          "estado",
          "respuesta",
          "fechaRespuesta",
        ],
      },
      ReclamoInput: {
        type: "object",
        required: [
          "tipo",
          "nombre",
          "documento",
          "telefono",
          "email",
          "direccion",
          "bienContratado",
          "detalle",
          "pedidoDeseado",
        ],
        properties: {
          tipo: { $ref: "#/components/schemas/TipoReclamo" },
          nombre: { type: "string", minLength: 2, maxLength: 120, example: "Ana Pérez" },
          documento: {
            type: "string",
            minLength: 6,
            maxLength: 20,
            example: "12345678",
            description: "DNI o CE (letras, números y guiones)",
          },
          telefono: { type: "string", minLength: 6, maxLength: 30, example: "999888777" },
          email: { type: "string", format: "email", maxLength: 150, example: "ana@example.com" },
          direccion: { type: "string", minLength: 5, maxLength: 250, example: "Av. Principal 123, Lima" },
          bienContratado: { type: "string", minLength: 3, maxLength: 250, example: "Gorra Snapback Negra" },
          monto: {
            type: "number",
            minimum: 0,
            maximum: 99999999.99,
            nullable: true,
            example: 45.9,
          },
          detalle: { type: "string", minLength: 10, maxLength: 2000, example: "El producto llegó con una costura abierta." },
          pedidoDeseado: { type: "string", minLength: 5, maxLength: 1000, example: "Solicito el cambio por otra unidad." },
        },
      },
      ResponderReclamoInput: {
        type: "object",
        required: ["respuesta"],
        properties: {
          respuesta: {
            type: "string",
            minLength: 5,
            maxLength: 2000,
            example: "Hemos revisado tu caso y coordinado el cambio por WhatsApp.",
          },
        },
      },
      ReclamoResponse: {
        type: "object",
        properties: {
          reclamo: { $ref: "#/components/schemas/Reclamo" },
          numeroHoja: { type: "string", example: "LR-000123" },
        },
        required: ["reclamo"],
      },
      ReclamosListResponse: {
        type: "object",
        properties: {
          data: {
            type: "array",
            items: { $ref: "#/components/schemas/Reclamo" },
          },
          meta: {
            type: "object",
            properties: {
              page: { type: "integer", example: 1 },
              limit: { type: "integer", example: 10 },
              total: { type: "integer", example: 1 },
            },
            required: ["page", "limit", "total"],
          },
        },
        required: ["data", "meta"],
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
          {
            name: "incluirInactivos",
            in: "query",
            required: false,
            schema: { type: "boolean", default: false },
            description:
              "Solo para administradores: incluir productos inactivos cuando es true",
          },
          {
            name: "orden",
            in: "query",
            required: false,
            schema: {
              type: "string",
              enum: ["precio_asc", "precio_desc", "recientes"],
            },
            description: "Orden del listado",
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
    "/api/pedidos": {
      get: {
        tags: ["Pedidos"],
        summary: "Listar todos los pedidos con filtro por estado (solo admin)",
        security: [{ bearerAuth: [] }],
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
            schema: { type: "integer", minimum: 1, maximum: 50, default: 10 },
            description: "Cantidad de pedidos por página (máximo 50)",
          },
          {
            name: "estado",
            in: "query",
            required: false,
            schema: { $ref: "#/components/schemas/EstadoPedido" },
            description: "Filtrar por estado del pedido",
          },
        ],
        responses: {
          200: {
            description: "Listado paginado de pedidos",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/PedidosListResponse" },
              },
            },
          },
          400: {
            description: "Parámetros de consulta inválidos",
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
      post: {
        tags: ["Pedidos"],
        summary: "Crear un pedido para el usuario autenticado",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/PedidoInput" },
            },
          },
        },
        responses: {
          201: {
            description: "Pedido creado con sus detalles",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/PedidoResponse" },
              },
            },
          },
          400: {
            description: "Datos inválidos, variante inexistente, producto inactivo, stock insuficiente o cupón inválido",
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
        },
      },
    },
    "/api/pedidos/mis-pedidos": {
      get: {
        tags: ["Pedidos"],
        summary: "Listar los pedidos del usuario autenticado",
        security: [{ bearerAuth: [] }],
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
            schema: { type: "integer", minimum: 1, maximum: 50, default: 10 },
            description: "Cantidad de pedidos por página (máximo 50)",
          },
        ],
        responses: {
          200: {
            description: "Listado paginado de pedidos del usuario",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/PedidosListResponse" },
              },
            },
          },
          400: {
            description: "Parámetros de consulta inválidos",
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
        },
      },
    },
    "/api/pedidos/{id}": {
      get: {
        tags: ["Pedidos"],
        summary: "Obtener un pedido por ID (admin o dueño del pedido)",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "integer", minimum: 1 },
            description: "ID del pedido",
          },
        ],
        responses: {
          200: {
            description: "Pedido encontrado",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/PedidoResponse" },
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
          404: {
            description: "Pedido no encontrado o no pertenece al usuario",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/Error" } },
            },
          },
        },
      },
    },
    "/api/pedidos/{id}/estado": {
      patch: {
        tags: ["Pedidos"],
        summary: "Actualizar el estado de un pedido (solo admin)",
        description:
          "Al pasar a cancelado se devuelve el stock de las variantes. No se puede cancelar dos veces ni cambiar un pedido cancelado o entregado.",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "integer", minimum: 1 },
            description: "ID del pedido",
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/ActualizarEstadoPedidoInput" },
            },
          },
        },
        responses: {
          200: {
            description: "Estado actualizado",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/PedidoResponse" },
              },
            },
          },
          400: {
            description: "ID o estado inválido, o transición no permitida",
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
            description: "Pedido no encontrado",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/Error" } },
            },
          },
        },
      },
    },
    "/api/cupones/validar": {
      post: {
        tags: ["Cupones"],
        summary: "Validar un cupón por código (público)",
        description: "Endpoint público con rate limit. Devuelve 404 genérico si el cupón no existe o está inactivo.",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/ValidarCuponInput" },
            },
          },
        },
        responses: {
          200: {
            description: "Cupón válido",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ValidarCuponResponse" },
              },
            },
          },
          400: {
            description: "Datos de entrada inválidos",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/Error" } },
            },
          },
          404: {
            description: "Cupón no válido o inactivo",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/Error" } },
            },
          },
          429: {
            description: "Demasiados intentos de validación",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/Error" } },
            },
          },
        },
      },
    },
    "/api/cupones": {
      get: {
        tags: ["Cupones"],
        summary: "Listar cupones (solo admin)",
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: "Listado de cupones",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/CuponesListResponse" },
              },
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
      post: {
        tags: ["Cupones"],
        summary: "Crear un cupón (solo admin)",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/CuponInput" },
            },
          },
        },
        responses: {
          201: {
            description: "Cupón creado",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/CuponResponse" },
              },
            },
          },
          400: {
            description: "Datos inválidos",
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
          409: {
            description: "El código de cupón ya existe",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/Error" } },
            },
          },
        },
      },
    },
    "/api/cupones/{id}": {
      patch: {
        tags: ["Cupones"],
        summary: "Activar o desactivar un cupón (solo admin)",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "integer", minimum: 1 },
            description: "ID del cupón",
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/CuponUpdate" },
            },
          },
        },
        responses: {
          200: {
            description: "Cupón actualizado",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/CuponResponse" },
              },
            },
          },
          400: {
            description: "ID o datos inválidos",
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
            description: "Cupón no encontrado",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/Error" } },
            },
          },
        },
      },
    },
    "/api/categorias": {
      get: {
        tags: ["Categorías"],
        summary: "Listar categorías",
        description:
          "Los clientes y visitantes ven solo categorías con productos activos. Un administrador autenticado ve todas.",
        responses: {
          200: {
            description: "Listado de categorías",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/CategoriasListResponse" },
              },
            },
          },
        },
      },
      post: {
        tags: ["Categorías"],
        summary: "Crear una categoría (solo admin)",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/CategoriaInput" },
            },
          },
        },
        responses: {
          201: {
            description: "Categoría creada",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/CategoriaResponse" },
              },
            },
          },
          400: {
            description: "Datos inválidos",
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
          409: {
            description: "La categoría ya existe",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/Error" } },
            },
          },
        },
      },
    },
    "/api/categorias/{id}": {
      put: {
        tags: ["Categorías"],
        summary: "Actualizar una categoría (solo admin)",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "integer", minimum: 1 },
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/CategoriaInput" },
            },
          },
        },
        responses: {
          200: {
            description: "Categoría actualizada",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/CategoriaResponse" },
              },
            },
          },
          400: {
            description: "ID o datos inválidos",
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
            description: "Categoría no encontrada",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/Error" } },
            },
          },
          409: {
            description: "La categoría ya existe",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/Error" } },
            },
          },
        },
      },
    },
    "/api/productos/{id}/variantes": {
      post: {
        tags: ["Productos"],
        summary: "Crear una variante para un producto (solo admin)",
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
              schema: { $ref: "#/components/schemas/VarianteInput" },
            },
          },
        },
        responses: {
          201: {
            description: "Variante creada",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/VarianteResponse" },
              },
            },
          },
          400: {
            description: "Datos inválidos",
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
    "/api/variantes/{id}": {
      patch: {
        tags: ["Productos"],
        summary: "Actualizar una variante (solo admin)",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "integer", minimum: 1 },
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/VarianteUpdate" },
            },
          },
        },
        responses: {
          200: {
            description: "Variante actualizada",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/VarianteResponse" },
              },
            },
          },
          400: {
            description: "ID o datos inválidos",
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
            description: "Variante no encontrada",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/Error" } },
            },
          },
        },
      },
      delete: {
        tags: ["Productos"],
        summary: "Eliminar una variante sin pedidos asociados (solo admin)",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "integer", minimum: 1 },
          },
        ],
        responses: {
          200: {
            description: "Variante eliminada",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    message: { type: "string", example: "Variante eliminada" },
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
            description: "Variante no encontrada",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/Error" } },
            },
          },
          409: {
            description: "La variante tiene pedidos asociados",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/Error" } },
            },
          },
        },
      },
    },
    "/api/uploads/firma": {
      post: {
        tags: ["Admin"],
        summary: "Firmar una subida directa a Cloudinary (solo admin)",
        description:
          "Devuelve la firma necesaria para que el navegador suba la imagen directamente a Cloudinary. El API secret nunca se expone.",
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: "Firma generada",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/UploadFirmaResponse" },
              },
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
          503: {
            description: "Cloudinary no está configurado",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/Error" } },
            },
          },
        },
      },
    },
    "/api/admin/resumen": {
      get: {
        tags: ["Admin"],
        summary: "Resumen del panel administrativo (solo admin)",
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: "Resumen de pedidos, ventas, productos y stock bajo",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ResumenAdmin" },
              },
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
    "/api/reclamos": {
      post: {
        tags: ["Reclamos"],
        summary: "Registrar un reclamo o queja en el Libro de Reclamaciones (público)",
        description:
          "Endpoint público con rate limit estricto de 5 solicitudes por hora por IP. Valida los datos con zod, aplica límites de longitud y sanitización básica. Devuelve el número de hoja con formato LR-000123.",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/ReclamoInput" },
            },
          },
        },
        responses: {
          201: {
            description: "Reclamo o queja registrado",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ReclamoResponse" },
              },
            },
          },
          400: {
            description: "Datos de entrada inválidos",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/Error" } },
            },
          },
          429: {
            description: "Demasiados reclamos enviados desde la misma IP",
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/Error" } },
            },
          },
        },
      },
      get: {
        tags: ["Reclamos"],
        summary: "Listar reclamos y quejas con paginación y filtro por estado (solo admin)",
        security: [{ bearerAuth: [] }],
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
            schema: { type: "integer", minimum: 1, maximum: 50, default: 10 },
            description: "Cantidad de reclamos por página (máximo 50)",
          },
          {
            name: "estado",
            in: "query",
            required: false,
            schema: { $ref: "#/components/schemas/EstadoReclamo" },
            description: "Filtrar por estado",
          },
        ],
        responses: {
          200: {
            description: "Listado paginado de reclamos",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ReclamosListResponse" },
              },
            },
          },
          400: {
            description: "Parámetros de consulta inválidos",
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
    "/api/reclamos/{id}": {
      patch: {
        tags: ["Reclamos"],
        summary: "Registrar la respuesta de un reclamo y marcarlo como atendido (solo admin)",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "integer", minimum: 1 },
            description: "ID del reclamo",
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/ResponderReclamoInput" },
            },
          },
        },
        responses: {
          200: {
            description: "Reclamo atendido con respuesta registrada",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ReclamoResponse" },
              },
            },
          },
          400: {
            description: "ID o datos inválidos",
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
            description: "Reclamo no encontrado",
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
