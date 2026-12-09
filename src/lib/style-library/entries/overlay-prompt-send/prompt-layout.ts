/**
 * The prompt box's measurements on the design frame. Its height follows the
 * prompt's estimated line count (two to three lines), so the toolbar never
 * covers the words.
 */
export const BOX_W = 920;
export const BOX_LEFT = (1080 - BOX_W) / 2;
export const RADIUS = 28;
export const PAD_X = 48;
export const PAD_TOP = 44;
export const FONT = 54;
export const LINE = 1.28;
export const TOOLBAR_H = 146;
export const SEND = 96;
/** The send button's middle, from the box's right and bottom edges. */
export const SEND_INSET = 30 + SEND / 2;

/** Rough width of Inter 500 per character, in em, averaged over a sentence. */
const AVG_EM = 0.52;

export function lineCount(text: string): number {
  const perLine = Math.floor((BOX_W - PAD_X * 2) / (FONT * AVG_EM));
  let lines = 1;
  let used = 0;
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const add = (used ? 1 : 0) + word.length;
    if (used + add > perLine && used > 0) {
      lines += 1;
      used = word.length;
    } else used += add;
  }
  return Math.min(3, Math.max(2, lines));
}

export interface BoxLayout {
  top: number;
  height: number;
  /** The send button's middle on the design frame: the point the camera pushes toward. */
  sendX: number;
  sendY: number;
}

export function boxLayout(text: string, centerY: number): BoxLayout {
  const height = PAD_TOP + lineCount(text) * FONT * LINE + TOOLBAR_H;
  const top = centerY - height / 2;
  return {
    top,
    height,
    sendX: BOX_LEFT + BOX_W - SEND_INSET,
    sendY: top + height - SEND_INSET,
  };
}
