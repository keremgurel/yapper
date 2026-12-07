/** Widths of Inter at its heaviest, as a share of the type size, with tight tracking taken off. */
const NARROW = /[.,:;'| ]/;
const WIDE = /[$%€£@&+]/;
const WIDEST = /[MWmw]/;
const TRACKING = 0.06;

const charWidth = (ch: string): number =>
  (NARROW.test(ch)
    ? 0.3
    : WIDEST.test(ch)
      ? 0.95
      : WIDE.test(ch)
        ? 0.8
        : 0.68) - TRACKING;

/** The type size that fits `text` on one line in `width` px: `max` when it fits, never below `min`. */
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
