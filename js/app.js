import { getProduct } from "./products.js";
import { initEditor } from "./editor.js";
import { buildWhatsAppUrl } from "./whatsapp.js";

// Escribe tu número con código de país, solo dígitos.
// Ejemplo de formato para Perú: 51987654321
const WHATSAPP_NUMBER = "+584242196141";

const editor = initEditor();
const productSelect = document.getElementById("productSelect");
const sizeField = document.getElementById("sizeField");
const sizeSelect = document.getElementById("sizeSelect");
const quantityInput = document.getElementById("quantity");
const notesInput = document.getElementById("orderNotes");
const orderButton = document.getElementById("orderButton");

function selectProduct(id) {
  const product = getProduct(id);
  productSelect.value = product.id;
  editor.setProduct(product.id);
  sizeField.hidden = !product.wearable;

  document.querySelectorAll(".product-card").forEach((card) => {
    const active = card.dataset.product === product.id;
    card.classList.toggle("is-selected", active);
    card.setAttribute("aria-pressed", String(active));
  });
}

document.querySelectorAll(".product-card").forEach((card) => {
  card.addEventListener("click", () => {
    selectProduct(card.dataset.product);
    document.getElementById("personalizador").scrollIntoView({ behavior: "smooth" });
  });
});

productSelect.addEventListener("change", (event) => {
  selectProduct(event.target.value);
});

orderButton.addEventListener("click", () => {
  if (!WHATSAPP_NUMBER) {
    editor.showMessage(
      "Antes de usar el botón, configura WHATSAPP_NUMBER en js/app.js.",
      "error"
    );
    return;
  }

  const state = editor.getState();
  const product = getProduct(state.productId);
  const quantity = Math.max(1, Number(quantityInput.value) || 1);

  try {
    const url = buildWhatsAppUrl(WHATSAPP_NUMBER, {
      product: product.name,
      mode: state.mode,
      color: state.color,
      size: product.wearable ? sizeSelect.value : "No aplica",
      quantity,
      notes: notesInput.value.trim()
    });

    window.open(url, "_blank", "noopener,noreferrer");
  } catch (error) {
    editor.showMessage(error.message, "error");
  }
});
