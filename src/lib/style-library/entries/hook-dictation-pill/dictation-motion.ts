/**
 * The timeline of the dictation pill, with no drawing in it. Ported from the
 * glass-pill-dictation-typing card of video-shotcraft (Apache-2.0). The
 * recipe's frames at 30 fps are kept; only the typing window stretches with
 * the length of the line, and the light and the caret follow it the way the
 * recipe ties them to its 28 characters.
 */
import {
  clamp01,
  cubicBezier,
  easeInCubic,
  easeOutSettle,
  lerp,
  ramp,
} from "../../runtime/easing";

const F = 1 / 30;
const linear = clamp01;
/** The recipe's EASE.snappy and EASE.smooth. */
const snappy = cubicBezier(0.16, 1, 0.3, 1);
const smooth = cubicBezier(0.65, 0, 0.35, 1);

/** Typing starts at frame 8 and lays one character every 2 frames, evenly. */
const TYPE_START_S = 8 * F;
const PER_CHAR_S = 2 * F;
/** The light starts going at frame 10 and is out 8 frames after the last character. */
const GLOW_START_S = 10 * F;
const GLOW_TAIL_S = 8 * F;
/** The caret leads at frame 2 and leaves 2 frames after the last character, over 8. */
const CARET_IN_S = 2 * F;
const CARET_OUT_DELAY_S = 2 * F;
const CARET_OUT_S = 8 * F;
const EXIT_S = 0.25;

/** Seconds at which the last character is typed. */
export const typingEndS = (length: number): number =>
  TYPE_START_S + length * PER_CHAR_S;

/** How many characters are on screen at `time`. The epsilon keeps the last one from missing on a whole frame. */
export function typedCount(time: number, length: number): number {
  if (length <= 0) return 0;
  const p = clamp01((time - TYPE_START_S) / (length * PER_CHAR_S));
  return Math.floor(p * length + 1e-6);
}

/** The warm light inside and behind the pill: 1 at rest, 0 once the line is typed. */
export function glowAt(time: number, length: number): number {
  const end = typingEndS(length) + GLOW_TAIL_S;
  return 1 - ramp(time, GLOW_START_S, end - GLOW_START_S, smooth);
}

export function caretAt(time: number, length: number): number {
  const out = ramp(
    time,
    typingEndS(length) + CARET_OUT_DELAY_S,
    CARET_OUT_S,
    easeOutSettle,
  );
  return ramp(time, CARET_IN_S, 2 * F, linear) * (1 - out);
}

export interface PillPose {
  /** Opacity: full within 2 frames, before the pill has landed. */
  opacity: number;
  /** How far the landing has gone, 0..1, for the shadows that tighten as it lands. */
  land: number;
  scale: number;
  /** Depth blur in design pixels while it is still close to the lens. */
  blur: number;
}

/** The entrance: 1.25 times too big, landing in 20 frames, and a short fade at the end of the stretch. */
export function pillPose(time: number, durationS: number): PillPose {
  const land = ramp(time, 0, 20 * F, snappy);
  const leaving = easeInCubic(clamp01((time - (durationS - EXIT_S)) / EXIT_S));
  return {
    opacity: ramp(time, 0, 2 * F, linear) * (1 - leaving),
    land,
    scale: lerp(1.25, 1, land),
    blur: 6 * (1 - ramp(time, 0, 14 * F, easeOutSettle)),
  };
}

/** Bar `index` of the voice button: its base height plus a faint breath of 2.4 px. */
export const barHeight = (base: number, index: number, time: number) =>
  base + 2.4 * Math.sin(time * 30 * 0.5 + index * 1.7);
