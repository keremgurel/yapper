import { measureText } from "../hook-pill-swap/measure-text";
import { voiceAt, voicedText } from "./palettes";

/** The pill's left edge. The words and the lead line start inside it. */
export const PILL_X = 72;
/** Room kept clear on the right of the widest pill. */
const RIGHT_MARGIN = 72;
const MAX_SIZE = 136;
const MIN_SIZE = 56;
/** The middle of the pill: higher with a lead line above it, so the lead, the pill and the rows below sit centred together. */
export const centerY = (hasLead: boolean): number => (hasLead ? 860 : 960);

export interface BeatLayout {
  size: number;
  rowH: number;
  pillH: number;
  padL: number;
  padR: number;
  /** The measured width of each word in its own type voice. */
  inkW: number[];
  leadSize: number;
}

/**
 * One type size for every word, as large as fits the widest pill on a 1080
 * frame. Rows, pill height and padding keep the recipe's proportions to it
 * (176, 156, 64 and 76 at 132 px).
 */
export function beatLayout(words: readonly string[]): BeatLayout {
  const widthAt1 = words.map((word, i) => {
    const voice = voiceAt(i);
    return (
      measureText(
        voicedText(word, voice),
        voice.weight,
        100,
        voice.tracking * 100,
      ) / 100
    );
  });
  const padShare = (64 + 76) / 132;
  const room = 1080 - PILL_X - RIGHT_MARGIN;
  const fit = room / (Math.max(...widthAt1) + padShare);
  const size = Math.round(Math.max(MIN_SIZE, Math.min(MAX_SIZE, fit)));
  return {
    size,
    rowH: Math.round((size * 176) / 132),
    pillH: Math.round((size * 156) / 132),
    padL: Math.round((size * 64) / 132),
    padR: Math.round((size * 76) / 132),
    inkW: widthAt1.map((w) => w * size),
    leadSize: Math.round(Math.max(52, Math.min(84, size * 0.62))),
  };
}
