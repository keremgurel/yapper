import {
  clamp01,
  cubicBezier,
  easeOutSettle,
  easeOvershoot,
  lerp,
  ramp,
} from "../../runtime/easing";
import { SETTLED_SCALE } from "./chip-layout";

/**
 * The chip-grid single select recipe of video-shotcraft (Apache-2.0) as plain
 * numbers. Its timing is in frames at 30 fps, so the clock is read in frames
 * and every value below is the recipe's own.
 */
export const FPS = 30;
export const snappy = cubicBezier(0.16, 1, 0.3, 1);
const smooth = cubicBezier(0.65, 0, 0.35, 1);
export const swift = cubicBezier(0.4, 0, 0.2, 1);
const exit = cubicBezier(0.7, 0, 0.84, 0);
const outQuad = (t: number) => 1 - (1 - t) * (1 - t);
const linear = (f: number, a: number, b: number) => clamp01((f - a) / (b - a));

/** The one frame of the grey press. */
export const PRESS_FRAME = 56;
/** The rest clear and the picked chip moves up this long after the press. */
export const COLLAPSE_FRAME = 101;
const COLLAPSE_FRAMES = 18;
export const QUESTION_WORDS = { start: 3, each: 16, gap: 2.5 };
export const RESULT_CHARS = { start: 116, each: 14, gap: 1.2 };
const NOTE_AT = 128;

/** Chips rise one after another from frame 8, 3 frames apart, 16 frames each. */
export const chipIn = (f: number, index: number) =>
  ramp(f, 8 + index * 3, 16, snappy);

/** Every chip that was not picked: full, then 18% in place, then gone. */
export function otherOpacity(f: number, index: number): number {
  const fade = outQuad(linear(f, PRESS_FRAME + 1, PRESS_FRAME + 10));
  const gone = outQuad(linear(f, COLLAPSE_FRAME, COLLAPSE_FRAME + 9));
  return chipIn(f, index) * lerp(1, 0.18, fade) * (1 - gone);
}

export interface PickedPose {
  /** 1 on the press frame only. */
  flash: number;
  /** 0..1 from the chip colour to the picked colour, linear over 5 frames. */
  dark: number;
  /** 0..1 up to the settled place on the centre line. */
  lift: number;
  scale: number;
  elevation: number;
}

export function pickedPose(f: number): PickedPose {
  const flash = Math.floor(f + 1e-6) === PRESS_FRAME ? 1 : 0;
  const dark = linear(f, PRESS_FRAME + 1, PRESS_FRAME + 6);
  const press = linear(f, PRESS_FRAME + 1, PRESS_FRAME + 10);
  const pulse = 1 + Math.sin(press * Math.PI) * 0.04;
  const lift = ramp(f, COLLAPSE_FRAME, COLLAPSE_FRAMES, smooth);
  return {
    flash,
    dark,
    lift,
    scale: pulse * lerp(1, SETTLED_SCALE, lift),
    elevation: 6 + 10 * dark + 26 * lift,
  };
}

/** The question rises out of the way just before the picked chip takes its line. */
export const questionOut = (f: number) => ramp(f, COLLAPSE_FRAME - 4, 16, exit);

/** The pointer comes in, arcs to the chip, presses, and leaves after the pick. */
export function pointerPose(f: number) {
  return {
    travel: ramp(f, 26, PRESS_FRAME - 2 - 26, swift),
    press:
      f >= PRESS_FRAME - 1 && f < PRESS_FRAME + 6
        ? 1 - 0.16 * Math.sin((Math.PI * (f - PRESS_FRAME + 1)) / 7)
        : 1,
    show: ramp(f, 24, 8, easeOutSettle) * (1 - ramp(f, 70, 12, easeOutSettle)),
  };
}

/** The note pops in with an overshoot. */
export const noteIn = (f: number) => ramp(f, NOTE_AT, 14, easeOvershoot);
