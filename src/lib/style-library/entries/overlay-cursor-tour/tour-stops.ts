import { STAND_IN_APP_PAGE_STOPS } from "../../samples/stand-in-app-page";

export interface TourStop {
  /** Shown beside the stop; empty for none. */
  label: string;
  /** Where on the page, as fractions of its width and height. */
  x: number;
  y: number;
}

export const MAX_STOPS = 4;

const clampFraction = (percent: number) =>
  Math.min(0.97, Math.max(0.03, percent / 100));

/** Reads `85 58` or `85, 58` as percent across and down. */
const parseSpot = (text: string): { x: number; y: number } | null => {
  const numbers = text.match(/-?\d+(\.\d+)?/g);
  if (!numbers || numbers.length < 2) return null;
  return {
    x: clampFraction(Number(numbers[0])),
    y: clampFraction(Number(numbers[1])),
  };
};

/**
 * One stop per line, `label | across down` with the spot optional. A stop
 * without a spot takes the route's own place for its turn, which runs down a
 * tall page with each stop next to the last. Empty text tours four
 * unlabelled stops.
 */
export function parseStops(text: string): TourStop[] {
  const lines = text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, MAX_STOPS);
  if (lines.length === 0) {
    return STAND_IN_APP_PAGE_STOPS.map((spot) => ({ label: "", ...spot }));
  }
  return lines.map((line, i) => {
    const [label, ...rest] = line.split("|");
    const spot = parseSpot(rest.join(" ")) ?? STAND_IN_APP_PAGE_STOPS[i];
    return { label: label.trim(), x: spot.x, y: spot.y };
  });
}
