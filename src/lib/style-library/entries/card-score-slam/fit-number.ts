/** Widths of Inter at its heaviest, as a share of the type size, with the number's tight tracking taken off. */
const NARROW = /[.,:;'| ]/;
const WIDE = /[$%€£@&]/;
const WIDEST = /[MWmw]/;
const TRACKING = 0.05;

const charWidth = (ch: string): number =>
  (NARROW.test(ch)
    ? 0.3
    : WIDEST.test(ch)
      ? 0.95
      : WIDE.test(ch)
        ? 0.74
        : 0.62) - TRACKING;

/**
 * The type size that fits `text` on one line in `width` px: `max` when it
 * fits, smaller for long numbers, never below `min`.
 */
export function fitNumberSize(
  text: string,
  width: number,
  max: number,
  min: number,
): number {
  const em = [...text].reduce((sum, ch) => sum + charWidth(ch), 0);
  if (em <= 0) return max;
  return Math.round(Math.max(min, Math.min(max, width / em)));
}
