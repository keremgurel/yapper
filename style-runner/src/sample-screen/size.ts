/**
 * The stand-in clips that sit in a layout's picture box in previews. Each is
 * rendered once to public/style-samples (see SampleScreen.tsx). The content
 * stays inside a centred safe area so any box shape crops only backdrop.
 */
export const SAMPLE_SCREEN = {
  width: 1400,
  height: 1000,
  fps: 30,
  frames: 180,
};

/** The tall one, for layouts where the clip fills the whole frame. */
export const SAMPLE_SCREEN_TALL = {
  width: 1080,
  height: 1920,
  fps: 30,
  frames: 180,
};

/** Narrow, for a half-width column such as side by side. */
export const SAMPLE_SCREEN_NARROW = {
  width: 720,
  height: 1920,
  fps: 30,
  frames: 180,
};

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface ScreenPlan {
  hero: Rect;
  /** Two quieter cards: behind the hero on the wide clip, under it on the tall one. */
  chips: [Rect, Rect];
  /** Whether the chips sit behind the hero, tilted, or in the open below it. */
  chipsBehind: boolean;
}

/** Wide: the hero card in the middle with two cards peeking from behind it. */
export const WIDE_PLAN: ScreenPlan = {
  hero: { x: 250, y: 200, w: 900, h: 600 },
  chips: [
    { x: 170, y: 150, w: 420, h: 190 },
    { x: 810, y: 660, w: 420, h: 190 },
  ],
  chipsBehind: true,
};

/**
 * Tall: the hero card above the caption line, two cards on the left below
 * it, and the bottom right left open for a face cam card.
 */
export const TALL_PLAN: ScreenPlan = {
  hero: { x: 70, y: 170, w: 940, h: 540 },
  chips: [
    { x: 70, y: 1190, w: 540, h: 170 },
    { x: 70, y: 1390, w: 540, h: 170 },
  ],
  chipsBehind: false,
};

/**
 * Narrow: everything stacked in the middle 500 px, so the half-width box of
 * side by side, which shows about the middle 540 px, crops only backdrop.
 */
export const NARROW_PLAN: ScreenPlan = {
  hero: { x: 110, y: 380, w: 500, h: 560 },
  chips: [
    { x: 110, y: 1000, w: 500, h: 170 },
    { x: 110, y: 1200, w: 500, h: 170 },
  ],
  chipsBehind: false,
};

export type ScreenShape = "wide" | "tall" | "narrow";

export const PLANS: Record<ScreenShape, ScreenPlan> = {
  wide: WIDE_PLAN,
  tall: TALL_PLAN,
  narrow: NARROW_PLAN,
};
