import { INTER } from "../../shared/ink";

const FALLBACK_FAMILY = `"${INTER}", -apple-system, "Helvetica Neue", Arial, sans-serif`;

/** A canvas font cannot read a CSS variable, so the app's loaded Inter is looked up and named first. */
function canvasFamily(): string {
  const loaded = getComputedStyle(document.documentElement)
    .getPropertyValue("--font-inter")
    .trim();
  return loaded ? `${loaded}, ${FALLBACK_FAMILY}` : FALLBACK_FAMILY;
}

/** Inter 700 and 800 run about this wide per character, as a share of the size, for when there is no canvas. */
const CHAR_W = 0.58;

let canvas: HTMLCanvasElement | null = null;

/**
 * The width of one line of Inter at `size` px, measured on an offscreen
 * canvas so it is right before anything is mounted, with letter spacing
 * added per character the way CSS adds it.
 */
export function measureText(
  text: string,
  weight: number,
  size: number,
  letterSpacing = 0,
): number {
  const extra = letterSpacing * text.length;
  if (typeof document === "undefined")
    return text.length * size * CHAR_W + extra;
  canvas ??= document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return text.length * size * CHAR_W + extra;
  // Measured large and scaled down, so rounding at a small size does not drift once the type is blown up.
  ctx.font = `${weight} 200px ${canvasFamily()}`;
  return (ctx.measureText(text).width * size) / 200 + extra;
}
