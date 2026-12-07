import {
  clamp01,
  cubicBezier,
  easeOutSettle,
  easeOvershoot,
  lerp,
  ramp,
} from "../../runtime/easing";

/**
 * The word relay as plain numbers. The technique and its timing come from the
 * word-relay-geometry card of video-shotcraft (Apache-2.0). Its timing is in
 * frames at 30 fps, so the clock is read in frames and every value below is
 * the recipe's own.
 */
export const FPS = 30;
export const EASE = {
  snappy: cubicBezier(0.16, 1, 0.3, 1),
  out: easeOutSettle,
  smooth: cubicBezier(0.65, 0, 0.35, 1),
  swift: cubicBezier(0.4, 0, 0.2, 1),
  exit: cubicBezier(0.7, 0, 0.84, 0),
  overshoot: easeOvershoot,
} as const;

export interface RelaySlot {
  /** First frame of the entrance. */
  inF: number;
  /** First frame of the exit, or null for the last word, which stays. */
  outF: number | null;
}

/** Three beats of about 60 frames that overlap by 6, so each word hands over to the next. */
export const SLOTS: readonly RelaySlot[] = [
  { inF: 2, outF: 52 },
  { inF: 56, outF: 112 },
  { inF: 116, outF: null },
];

/** The whole relay, including the 22 frame hold on the last word. */
export const RELAY_FRAMES = 180;

const ENTER_F = 14;
const EXIT_F = 10;

/** In over 14 frames, out over 10, and whether the word is on screen at all. */
export function envelope(f: number, slot: RelaySlot) {
  const tin = ramp(f, slot.inF, ENTER_F, EASE.snappy);
  const tout = slot.outF === null ? 0 : ramp(f, slot.outF, EXIT_F, EASE.exit);
  return { tin, tout, alive: f >= slot.inF - 1 && tout < 1 };
}

/** The word pushes in from 1.06 out of soft focus and leaves at 0.86 losing focus. */
export function wordLook(f: number, slot: RelaySlot) {
  const { tin, tout } = envelope(f, slot);
  return {
    scale: lerp(1.06, 1, tin) * lerp(1, 0.86, tout),
    /** Blur at the recipe's 230 px word size: scale it with the word. */
    blur: (1 - tin) * 10 + tout * 12,
    opacity: clamp01(tin * 1.6) * (1 - tout),
  };
}

const FILL_DELAY_F = 10;
const FILL_F = 18;
/** Half the width of the soft wipe edge, in percent of the word. */
const FEATHER = 7;

/** The fill wipes in left to right 10 frames after the entrance, with a soft edge. */
export function fillWipe(f: number, slot: RelaySlot) {
  const progress = ramp(f, slot.inF + FILL_DELAY_F, FILL_F, EASE.swift);
  const edge = progress * (100 + FEATHER * 2) - FEATHER;
  const mask = `linear-gradient(90deg, #000 ${(edge - FEATHER).toFixed(2)}%, transparent ${(edge + FEATHER).toFixed(2)}%)`;
  return { progress, mask };
}

/** The last word: chrome comes in, a sheen sweeps across, then it settles to clean colour. */
export function chromeStages(f: number) {
  const white = ramp(f, 146, 12, EASE.out);
  return {
    chrome: ramp(f, 120, 10, EASE.out),
    sweep: ramp(f, 124, 24, EASE.smooth),
    white,
    bloom: Math.sin(clamp01((f - 146) / 22) * Math.PI) * 0.9 + white * 0.35,
  };
}

/** The camera pushes in from 1 to 1.025 over the whole relay. */
export const cameraScale = (f: number) =>
  lerp(1, 1.025, ramp(f, 0, RELAY_FRAMES, EASE.smooth));

/** The light brightens once as the last word settles. */
export const flare = (f: number) => Math.sin(clamp01((f - 146) / 26) * Math.PI);

/** The line of light under the last word opens out from a fifth of its width. */
export const horizon = (f: number) => ({
  opacity: ramp(f, 148, 14, EASE.out) * 0.8,
  scaleX: lerp(0.2, 1, ramp(f, 146, 22, EASE.snappy)),
});
