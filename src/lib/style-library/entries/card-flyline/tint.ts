import { rgba } from "../../shared/rgba";

/** `hex` moved `amount` of the way to white, as `#RRGGBB`. */
export function towardWhite(hex: string, amount: number): string {
  const out = [0, 1, 2].map((i) => {
    const c = parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
    return Math.round(c + (255 - c) * amount)
      .toString(16)
      .padStart(2, "0");
  });
  return `#${out.join("")}`.toUpperCase();
}

/** Soft fill for the dots at either end of the line. */
export const endDotFill = (glowColor: string): string => rgba(glowColor, 0.24);
