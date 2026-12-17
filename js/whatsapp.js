export function buildWhatsAppUrl(number, order) {
  const digits = String(number).replace(/\D/g, "");

  if (!digits) {
    throw new Error("Falta configurar el número de WhatsApp.");
  }

  const viewMode = order.mode === "tryon"
    ? "Prueba referencial en una foto"
    : "Diseño sobre mockup del producto";

  const lines = [
    "Hola, quiero consultar por un pedido personalizado.",
    `Producto: ${order.product}`,
    `Vista elegida: ${viewMode}`,
    `Color referencial: ${order.color}`,
    `Talla: ${order.size || "No aplica / por confirmar"}`,
    `Cantidad: ${order.quantity}`,
    order.notes ? `Detalles: ${order.notes}` : "",
    "Adjuntaré manualmente la foto o el diseño en este chat."
  ].filter(Boolean);

  return `https://wa.me/${digits}?text=${encodeURIComponent(lines.join("\n"))}`;
}
