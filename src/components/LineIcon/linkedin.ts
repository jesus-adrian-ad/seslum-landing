/**
 * Trazos del ícono de LinkedIn sobre la rejilla de LineIcon, compartidos por el
 * pie de página y la sección de Noticias.
 */

import type { LineShape } from "./LineIcon";

export const LINKEDIN_SHAPES: readonly LineShape[] = [
  { kind: "path", d: "M8 13v13" },
  { kind: "circle", cx: 8, cy: 7.5, r: 1.6, dot: true },
  { kind: "path", d: "M14.5 26v-8a4.5 4.5 0 019 0v8" },
  { kind: "path", d: "M14.5 13v13" },
];
