import { rgba } from "../../shared/rgba";

export interface CardInk {
  text: string;
  muted: string;
  track: string;
  edge: string;
}

/** Relative luminance of a `#RRGGBB` colour, 0 for black and 1 for white. */
export function luminance(hex: string): number {
  const channel = (i: number) => {
    const c = parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(0) + 0.7152 * channel(1) + 0.0722 * channel(2);
}

/** Text on a card: near black on a light face, white on a dark one. */
export function cardInk(cardColor: string): CardInk {
  const base = luminance(cardColor) > 0.4 ? "#12151C" : "#FFFFFF";
  return {
    text: base,
    muted: rgba(base, 0.64),
    track: rgba(base, 0.12),
    edge: rgba(base, 0.1),
  };
}

/** The dust in the space: pale on a dark background, dark on a light one. */
export const moteColor = (background: string): string =>
  luminance(background) > 0.4 ? "#1A1E28" : "#F3EEE6";
