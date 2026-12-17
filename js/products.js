export const PRODUCTS = [
  {
    id: "franela",
    name: "Franela / polo",
    wearable: true,
    printArea: { x: 0.38, y: 0.39, w: 0.24, h: 0.19 }
  },
  {
    id: "chemise",
    name: "Camisa / chemise",
    wearable: true,
    printArea: { x: 0.38, y: 0.39, w: 0.24, h: 0.19 }
  },
  {
    id: "sueter",
    name: "Suéter",
    wearable: true,
    printArea: { x: 0.38, y: 0.40, w: 0.24, h: 0.19 }
  },
  {
    id: "medias",
    name: "Medias",
    wearable: false,
    printArea: { x: 0.48, y: 0.42, w: 0.19, h: 0.22 }
  },
  {
    id: "taza",
    name: "Taza",
    wearable: false,
    printArea: { x: 0.31, y: 0.32, w: 0.40, h: 0.29 }
  }
];

export function getProduct(id) {
  return PRODUCTS.find((product) => product.id === id) || PRODUCTS[0];
}

export function productSvg(id, color = "#37b9c7", opacity = 1) {
  const safeColor = /^#[0-9a-fA-F]{6}$/.test(color) ? color : "#37b9c7";
  const alpha = Math.max(0.2, Math.min(1, Number(opacity) || 1));

  const shapes = {
    franela: `
      <path d="M105 34 141 20Q150 48 159 20L195 34 248 75 225 111 198 93 198 306 102 306 102 93 75 111 52 75Z"
        fill="${safeColor}" fill-opacity="${alpha}" stroke="#fff" stroke-opacity=".85" stroke-width="5" stroke-linejoin="round"/>
      <path d="M138 25Q150 49 162 25" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="5"/>
    `,
    chemise: `
      <path d="M105 34 141 20Q150 48 159 20L195 34 248 75 225 111 198 93 198 306 102 306 102 93 75 111 52 75Z"
        fill="${safeColor}" fill-opacity="${alpha}" stroke="#fff" stroke-opacity=".85" stroke-width="5" stroke-linejoin="round"/>
      <path d="m137 25 13 25 13-25-4 49h-18Z" fill="#fff" fill-opacity=".78"/>
      <path d="M150 74v85" stroke="#fff" stroke-opacity=".8" stroke-width="3"/>
      <circle cx="150" cy="91" r="3" fill="#fff"/>
      <circle cx="150" cy="111" r="3" fill="#fff"/>
      <circle cx="150" cy="131" r="3" fill="#fff"/>
    `,
    sueter: `
      <path d="M105 40 139 21Q150 48 161 21L195 40 250 78 226 116 198 96 198 306 102 306 102 96 74 116 50 78Z"
        fill="${safeColor}" fill-opacity="${alpha}" stroke="#fff" stroke-opacity=".85" stroke-width="5" stroke-linejoin="round"/>
      <path d="M138 27Q150 54 162 27" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="5"/>
      <path d="M103 286h94M56 81l25 18M244 81l-25 18" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="5"/>
    `,
    medias: `
      <path d="M55 42h77v119c0 20 13 32 36 41l33 13c23 9 15 39-9 39H84c-30 0-43-24-33-52l20-49V42Z"
        fill="${safeColor}" fill-opacity="${alpha}" stroke="#fff" stroke-opacity=".88" stroke-width="5" stroke-linejoin="round"/>
      <path d="M168 42h77v119c0 20 13 32 36 41l8 4v24h-91c-30 0-43-24-33-52l20-49V42Z"
        fill="${safeColor}" fill-opacity="${alpha}" stroke="#fff" stroke-opacity=".88" stroke-width="5" stroke-linejoin="round"/>
      <path d="M56 69h76M169 69h76" stroke="#fff" stroke-opacity=".8" stroke-width="8"/>
    `,
    taza: `
      <path d="M55 65h166v177q0 24-25 24H80q-25 0-25-24Z"
        fill="${safeColor}" fill-opacity="${alpha}" stroke="#fff" stroke-opacity=".9" stroke-width="6"/>
      <path d="M221 93h20a39 39 0 0 1 0 78h-20" fill="none" stroke="${safeColor}" stroke-opacity="${alpha}" stroke-width="15"/>
      <path d="M72 85h130" stroke="#fff" stroke-opacity=".38" stroke-width="5"/>
    `
  };

  return `<svg viewBox="0 0 300 340" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${shapes[id] || shapes.franela}</svg>`;
}
