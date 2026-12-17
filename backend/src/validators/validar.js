export function validar(schema, fuente = "body") {
  return (req, res, next) => {
    const datos = fuente === "query" ? req.query : req.body;
    const resultado = schema.safeParse(datos ?? {});

    if (!resultado.success) {
      const errores = resultado.error.issues.map((issue) => ({
        campo: issue.path.join(".") || "general",
        mensaje: issue.message,
      }));

      return res.status(400).json({
        error: "Datos de entrada inválidos",
        errores,
      });
    }

    if (fuente === "query") {
      req.validatedQuery = resultado.data;
    } else {
      req.body = resultado.data;
    }

    return next();
  };
}
