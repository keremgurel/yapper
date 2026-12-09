/**
 * The lockup's type size and the estimate of how far the first word starts
 * off its final place, with no drawing in it. The estimate only sets where
 * the first word starts; it always ends on the browser's own layout.
 */

const FIT_WIDTH = 860;
const MAX_SIZE = 150;
const MIN_SIZE = 80;
/** Inter ExtraBold and Light at tight tracking, average glyph widths in ems, a little wide on purpose. */
const HEAVY_EM = 0.6;
const LIGHT_EM = 0.5;
export const GAP_EM = 0.2;

export interface MarkLayout {
  size: number;
  second: string[];
  /** How far right of its final place the first word starts, so it lands centred. */
  startShift: number;
}

export function layoutMark(first: string, second: string): MarkLayout | null {
  const a = first.trim();
  const b = second.trim();
  if (!a) return null;
  const letters = [...b];
  const em =
    [...a].length * HEAVY_EM +
    (letters.length ? GAP_EM + letters.length * LIGHT_EM : 0);
  const size = Math.round(
    Math.max(MIN_SIZE, Math.min(MAX_SIZE, FIT_WIDTH / em)),
  );
  const secondWidth = letters.length
    ? (GAP_EM + letters.length * LIGHT_EM) * size
    : 0;
  return { size, second: letters, startShift: secondWidth / 2 };
}
