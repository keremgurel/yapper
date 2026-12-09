/** Inter Extra Bold at tight tracking: average widths in ems, kept a little wide. */
const NARROW = /[.,:;'|! il1]/;
const WIDE = /[$%@&MWmw]/;
const charEm = (ch: string) =>
  NARROW.test(ch) ? 0.3 : WIDE.test(ch) ? 0.82 : 0.58;

/** The text may run this wide inside the brackets. */
export const TEXT_MAX_W = 840;
export const MAX_SIZE = 150;
export const MIN_SIZE = 72;

/** The biggest size up to 150 px at which `text` fits on one line. */
export function fitSize(text: string): number {
  const em = [...text].reduce((sum, ch) => sum + charEm(ch), 0);
  if (em <= 0) return MAX_SIZE;
  return Math.round(Math.max(MIN_SIZE, Math.min(MAX_SIZE, TEXT_MAX_W / em)));
}
