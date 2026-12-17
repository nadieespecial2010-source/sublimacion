import { getProduct, productSvg } from "./products.js";

export function initEditor() {
  const $ = (id) => document.getElementById(id);

  const state = {
    productId: "franela",
    mode: "tryon",
    color: $("#productColor").value,
    size: 48,
    x: 50,
    y: 48,
    file: null,
    imageUrl: ""
  };

  const photoStage = $("photoStage");
  const photoImage = $("photoImage");
  const photoEmpty = $("photoEmpty");
  const garmentLayer = $("garmentLayer");
  const designStage = $("designStage");
  const designImage = $("designImage");
  const printPlaceholder = $("printPlaceholder");
  const imageInput = $("imageInput");
  const status = $("statusMessage");
  const downloadButton = $("downloadButton");

  function showMessage(text, type = "") {
    status.textContent = text;
    status.className = `status-message ${type ? `is-${type}` : ""}`;
  }

  function positionGarment() {
    garmentLayer.style.left = `${state.x}%`;
    garmentLayer.style.top = `${state.y}%`;
    garmentLayer.style.width = `${state.size}%`;
    $("sizeValue").textContent = `${state.size}%`;
  }

  function render() {
    const product = getProduct(state.productId);

    if (!product.wearable && state.mode === "tryon") {
      state.mode = "design";
    }

    const isTryOn = state.mode === "tryon" && product.wearable;

    photoStage.hidden = !isTryOn;
    designStage.hidden = state.mode !== "design";
    photoEmpty.hidden = Boolean(state.imageUrl);
    photoImage.hidden = !state.imageUrl;
    garmentLayer.hidden = !state.imageUrl || !isTryOn;

    if (isTryOn) {
      garmentLayer.innerHTML = productSvg(state.productId, state.color, 0.78);
      positionGarment();
    }

    $("mockupArtwork").innerHTML = productSvg(state.productId, state.color, 1);

    const area = product.printArea;
    designImage.style.left = `${area.x * 100}%`;
    designImage.style.top = `${area.y * 100}%`;
    designImage.style.width = `${area.w * 100}%`;
    designImage.style.height = `${area.h * 100}%`;
    designImage.hidden = !state.imageUrl;
    printPlaceholder.hidden = Boolean(state.imageUrl);

    $("garmentSizeField").hidden = !product.wearable || state.mode !== "tryon";

    document.querySelectorAll(".mode-button").forEach((button) => {
      const active = button.dataset.mode === state.mode;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
      button.disabled = button.dataset.mode === "tryon" && !product.wearable;
    });

    $("previewTitle").textContent = state.mode === "tryon"
      ? "Prueba visual referencial"
      : "Diseño sobre producto";

    $("imageLabelTitle").textContent = state.mode === "tryon"
      ? "Sube una foto tuya"
      : "Sube el diseño que quieres estampar";

    $("imageHelp").textContent = state.mode === "tryon"
      ? "Para prendas, usa una foto de frente. Máximo 10 MB."
      : "JPG, PNG o WebP. Un PNG transparente suele funcionar mejor. Máximo 10 MB.";

    downloadButton.disabled = !state.file;
  }

  function setProduct(id) {
    const product = getProduct(id);
    state.productId = product.id;

    if (!product.wearable) {
      state.mode = "design";
      showMessage("Medias y tazas se muestran como mockup, no como prueba sobre el cuerpo.");
    } else {
      showMessage("");
    }

    render();
  }

  function setMode(mode) {
    const product = getProduct(state.productId);

    if (mode === "tryon" && !product.wearable) {
      showMessage("Esta categoría se muestra como diseño sobre un producto, no como prueba en una foto.");
      return;
    }

    state.mode = mode;
    showMessage("");
    render();
  }

  document.querySelectorAll(".mode-button").forEach((button) => {
    button.addEventListener("click", () => setMode(button.dataset.mode));
  });

  $("productColor").addEventListener("input", (event) => {
    state.color = event.target.value;
    render();
  });

  $("garmentSize").addEventListener("input", (event) => {
    state.size = Number(event.target.value);
    positionGarment();
  });

  $("resetPosition").addEventListener("click", () => {
    state.x = 50;
    state.y = 48;
    positionGarment();
  });

  imageInput.addEventListener("change", (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      showMessage("Usa una imagen JPG, PNG o WebP.", "error");
      imageInput.value = "";
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      showMessage("La imagen supera los 10 MB. Elige un archivo más pequeño.", "error");
      imageInput.value = "";
      return;
    }

    if (state.imageUrl) URL.revokeObjectURL(state.imageUrl);

    state.file = file;
    state.imageUrl = URL.createObjectURL(file);
    photoImage.src = state.imageUrl;
    designImage.src = state.imageUrl;

    photoImage.onerror = () => showMessage("No se pudo abrir la imagen. Prueba con otro archivo.", "error");

    showMessage("Imagen cargada en este dispositivo.", "success");
    render();
  });

  let dragging = false;

  garmentLayer.addEventListener("pointerdown", (event) => {
    if (garmentLayer.hidden) return;
    dragging = true;
    garmentLayer.setPointerCapture(event.pointerId);
    event.preventDefault();
  });

  garmentLayer.addEventListener("pointermove", (event) => {
    if (!dragging) return;

    const bounds = photoStage.getBoundingClientRect();
    state.x = Math.max(10, Math.min(90, ((event.clientX - bounds.left) / bounds.width) * 100));
    state.y = Math.max(10, Math.min(90, ((event.clientY - bounds.top) / bounds.height) * 100));
    positionGarment();
  });

  garmentLayer.addEventListener("pointerup", () => { dragging = false; });
  garmentLayer.addEventListener("pointercancel", () => { dragging = false; });

  function loadImage(url) {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = reject;
      image.src = url;
    });
  }

  async function svgToImage(svg) {
    const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);

    try {
      const image = await loadImage(url);
      URL.revokeObjectURL(url);
      return image;
    } catch (error) {
      URL.revokeObjectURL(url);
      throw error;
    }
  }

  function drawCover(context, image, x, y, width, height) {
    const scale = Math.max(width / image.width, height / image.height);
    const drawWidth = image.width * scale;
    const drawHeight = image.height * scale;
    context.drawImage(
      image,
      x + (width - drawWidth) / 2,
      y + (height - drawHeight) / 2,
      drawWidth,
      drawHeight
    );
  }

  function drawContain(context, image, x, y, width, height) {
    const scale = Math.min(width / image.width, height / image.height);
    const drawWidth = image.width * scale;
    const drawHeight = image.height * scale;
    context.drawImage(
      image,
      x + (width - drawWidth) / 2,
      y + (height - drawHeight) / 2,
      drawWidth,
      drawHeight
    );
  }

  async function downloadPreview() {
    if (!state.file || !state.imageUrl) {
      showMessage("Primero carga una imagen.", "error");
      return;
    }

    try {
      const product = getProduct(state.productId);
      const uploadedImage = await loadImage(state.imageUrl);
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("2d");

      if (state.mode === "tryon" && product.wearable) {
        canvas.width = 800;
        canvas.height = 1000;

        drawCover(context, uploadedImage, 0, 0, canvas.width, canvas.height);

        const stageBounds = photoStage.getBoundingClientRect();
        const layerBounds = garmentLayer.getBoundingClientRect();
        const scaleX = canvas.width / stageBounds.width;
        const scaleY = canvas.height / stageBounds.height;
        const garmentImage = await svgToImage(productSvg(state.productId, state.color, 0.78));

        context.drawImage(
          garmentImage,
          (layerBounds.left - stageBounds.left) * scaleX,
          (layerBounds.top - stageBounds.top) * scaleY,
          layerBounds.width * scaleX,
          layerBounds.height * scaleY
        );
      } else {
        canvas.width = 900;
        canvas.height = 720;
        context.fillStyle = "#f5f2eb";
        context.fillRect(0, 0, canvas.width, canvas.height);

        const productImage = await svgToImage(productSvg(state.productId, state.color, 1));
        const productWidth = 430;
        const productHeight = productWidth * (340 / 300);
        const productX = (canvas.width - productWidth) / 2;
        const productY = 45;

        context.drawImage(productImage, productX, productY, productWidth, productHeight);

        const area = product.printArea;
        const printX = productX + area.x * productWidth;
        const printY = productY + area.y * productHeight;
        const printWidth = area.w * productWidth;
        const printHeight = area.h * productHeight;

        context.save();
        context.beginPath();
        context.rect(printX, printY, printWidth, printHeight);
        context.clip();
        drawContain(context, uploadedImage, printX, printY, printWidth, printHeight);
        context.restore();
      }

      context.fillStyle = "rgba(20, 34, 53, .78)";
      context.fillRect(0, canvas.height - 36, canvas.width, 36);
      context.fillStyle = "#ffffff";
      context.font = "14px Arial";
      context.fillText("Vista referencial · KA Sublimación", 18, canvas.height - 13);

      const png = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
      if (!png) throw new Error("No se pudo crear la imagen.");

      const downloadUrl = URL.createObjectURL(png);
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = "vista-previa-ka-sublimacion.png";
      link.click();
      URL.revokeObjectURL(downloadUrl);

      showMessage("Vista previa descargada.", "success");
    } catch (error) {
      showMessage("No se pudo descargar la vista previa. Prueba con otra imagen.", "error");
    }
  }

  downloadButton.addEventListener("click", downloadPreview);

  render();

  return {
    setProduct,
    getState: () => ({ ...state }),
    showMessage
  };
}
