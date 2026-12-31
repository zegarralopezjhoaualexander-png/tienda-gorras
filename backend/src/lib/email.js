const RESEND_API_URL = "https://api.resend.com/emails";

const ETIQUETAS_PAGO = {
  yape: "Yape",
  plin: "Plin",
  transferencia: "Transferencia bancaria",
};

function escaparHtml(valor) {
  return String(valor ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function urlSitio() {
  return (process.env.FRONTEND_URL?.trim() || "http://localhost:3000").replace(
    /\/+$/,
    ""
  );
}

function remitente() {
  return (
    process.env.EMAIL_FROM?.trim() ||
    "Urban Moda Sport <onboarding@resend.dev>"
  );
}

function formatearPrecio(valor) {
  return `S/ ${Number(valor ?? 0).toFixed(2)}`;
}

function formatearFecha(valor) {
  const fecha = valor ? new Date(valor) : new Date();
  return fecha.toLocaleString("es-PE", {
    timeZone: "America/Lima",
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function etiquetaVariante(variante) {
  const talla = variante?.talla ? `, talla ${variante.talla}` : "";
  return `${variante?.color ?? ""}${talla}`;
}

async function enviarEmail({ to, subject, html, text }) {
  const apiKey = process.env.RESEND_API_KEY?.trim();

  if (!apiKey) {
    console.warn(
      `RESEND_API_KEY no configurada; no se envió el correo "${subject}" a ${to}`
    );
    return false;
  }

  console.log(`Intentando enviar correo "${subject}" a ${to}`);

  try {
    const respuesta = await fetch(RESEND_API_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: remitente(),
        to: [to],
        subject,
        html,
        text,
      }),
      signal: AbortSignal.timeout(10000),
    });

    if (!respuesta.ok) {
      const detalle = await respuesta.text().catch(() => "");
      console.error(
        `Error al enviar correo con Resend (${respuesta.status}): ${detalle}`
      );
      return false;
    }

    return true;
  } catch (error) {
    console.error("Error al enviar correo con Resend:", error?.message ?? error);
    return false;
  }
}

export async function enviarConfirmacionPedido({ pedido, usuario }) {
  if (!pedido?.id || !usuario?.email) {
    return false;
  }

  try {
    const enlace = `${urlSitio()}/pedido/${pedido.id}/gracias`;
    const metodoPago =
      ETIQUETAS_PAGO[pedido.metodoPago] ?? pedido.metodoPago ?? "";
    const filas = (pedido.detalles ?? []).map((detalle) => {
      const producto = detalle.producto?.nombre ?? "Producto";
      const variante = etiquetaVariante(detalle.variante);
      const cantidad = detalle.cantidad;
      const precio = formatearPrecio(detalle.precio);
      const subtotal = formatearPrecio(Number(detalle.precio) * cantidad);

      return {
        html: `<tr>
          <td style="padding:8px 0;border-bottom:1px solid #e5e7eb;">${escaparHtml(producto)}${variante ? ` <span style="color:#6b7280;">(${escaparHtml(variante)})</span>` : ""} × ${escaparHtml(cantidad)}</td>
          <td style="padding:8px 0;border-bottom:1px solid #e5e7eb;text-align:right;white-space:nowrap;">${escaparHtml(subtotal)}</td>
        </tr>`,
        texto: `${producto}${variante ? ` (${variante})` : ""} × ${cantidad}: ${subtotal}`,
      };
    });

    const html = `<!doctype html>
<html lang="es">
  <body style="margin:0;padding:24px;background:#f9fafb;font-family:Arial,Helvetica,sans-serif;color:#111827;">
    <div style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:12px;padding:32px;">
      <h1 style="margin:0 0 8px;font-size:22px;">¡Gracias por tu pedido, ${escaparHtml(usuario.nombre ?? "")}!</h1>
      <p style="margin:0 0 16px;color:#4b5563;">Recibimos tu pedido <strong>#${escaparHtml(pedido.id)}</strong> el ${escaparHtml(formatearFecha(pedido.fecha))}.</p>
      <p style="margin:0 0 16px;">Estado: <strong>${escaparHtml(pedido.estado ?? "pendiente")}</strong><br />Método de pago: <strong>${escaparHtml(metodoPago)}</strong></p>
      <table style="width:100%;border-collapse:collapse;font-size:14px;">
        <thead>
          <tr>
            <th style="text-align:left;padding:8px 0;border-bottom:2px solid #111827;">Producto</th>
            <th style="text-align:right;padding:8px 0;border-bottom:2px solid #111827;">Subtotal</th>
          </tr>
        </thead>
        <tbody>
          ${filas.map((fila) => fila.html).join("")}
        </tbody>
      </table>
      <p style="margin:16px 0 0;font-size:14px;color:#4b5563;">
        Subtotal: ${escaparHtml(formatearPrecio(pedido.subtotal))}<br />
        Descuento: ${escaparHtml(formatearPrecio(pedido.descuento))}<br />
        <strong style="font-size:16px;color:#111827;">Total: ${escaparHtml(formatearPrecio(pedido.total))}</strong>
      </p>
      <p style="margin:24px 0;">
        <a href="${escaparHtml(enlace)}" style="display:inline-block;background:#111827;color:#ffffff;text-decoration:none;padding:12px 20px;border-radius:8px;">Ver mi pedido</a>
      </p>
      <p style="margin:0;font-size:13px;color:#6b7280;">Si no realizaste este pedido, ignora este mensaje.</p>
    </div>
  </body>
</html>`;

    const text = [
      `¡Gracias por tu pedido, ${usuario.nombre ?? ""}!`,
      `Pedido #${pedido.id} - ${formatearFecha(pedido.fecha)}`,
      `Estado: ${pedido.estado ?? "pendiente"}`,
      `Método de pago: ${metodoPago}`,
      "",
      ...filas.map((fila) => `- ${fila.texto}`),
      "",
      `Subtotal: ${formatearPrecio(pedido.subtotal)}`,
      `Descuento: ${formatearPrecio(pedido.descuento)}`,
      `Total: ${formatearPrecio(pedido.total)}`,
      "",
      `Ver mi pedido: ${enlace}`,
    ].join("\n");

    return await enviarEmail({
      to: usuario.email,
      subject: `Confirmación de tu pedido #${pedido.id}`,
      html,
      text,
    });
  } catch (error) {
    console.error("Error al preparar el correo de pedido:", error?.message ?? error);
    return false;
  }
}

export async function enviarRespuestaReclamo({ reclamo }) {
  if (!reclamo?.id || !reclamo?.email) {
    return false;
  }

  try {
    const numeroHoja = `LR-${String(reclamo.id).padStart(6, "0")}`;
    const enlace = `${urlSitio()}/libro-de-reclamaciones`;

    const html = `<!doctype html>
<html lang="es">
  <body style="margin:0;padding:24px;background:#f9fafb;font-family:Arial,Helvetica,sans-serif;color:#111827;">
    <div style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:12px;padding:32px;">
      <h1 style="margin:0 0 8px;font-size:22px;">Respuesta a tu reclamo ${escaparHtml(numeroHoja)}</h1>
      <p style="margin:0 0 16px;color:#4b5563;">Hola ${escaparHtml(reclamo.nombre ?? "")}, hemos atendido tu reclamo registrado el ${escaparHtml(formatearFecha(reclamo.fecha))}.</p>
      <p style="margin:0 0 8px;font-weight:bold;">Respuesta:</p>
      <div style="white-space:pre-line;background:#f3f4f6;border-radius:8px;padding:16px;line-height:1.6;">${escaparHtml(reclamo.respuesta ?? "")}</div>
      <p style="margin:16px 0 0;font-size:14px;color:#4b5563;">Estado: <strong>${escaparHtml(reclamo.estado ?? "atendido")}</strong></p>
      <p style="margin:24px 0;">
        <a href="${escaparHtml(enlace)}" style="display:inline-block;background:#111827;color:#ffffff;text-decoration:none;padding:12px 20px;border-radius:8px;">Ir al libro de reclamaciones</a>
      </p>
    </div>
  </body>
</html>`;

    const text = [
      `Respuesta a tu reclamo ${numeroHoja}`,
      `Hola ${reclamo.nombre ?? ""},`,
      "",
      "Respuesta:",
      reclamo.respuesta ?? "",
      "",
      `Estado: ${reclamo.estado ?? "atendido"}`,
      `Libro de reclamaciones: ${enlace}`,
    ].join("\n");

    return await enviarEmail({
      to: reclamo.email,
      subject: `Respuesta a tu reclamo ${numeroHoja}`,
      html,
      text,
    });
  } catch (error) {
    console.error(
      "Error al preparar el correo de reclamo:",
      error?.message ?? error
    );
    return false;
  }
}
