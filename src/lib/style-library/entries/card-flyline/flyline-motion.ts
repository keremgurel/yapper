import {
  clamp01,
  cubicBezier,
  easeOutSettle,
  ramp,
} from "../../runtime/easing";

/**
 * The flyline-arc recipe of video-shotcraft (Apache-2.0) as plain numbers,
 * read in frames at 30 fps so every value below is the recipe's own. The
 * landing glow is borrowed from the same card's orb-flyline-relay recipe.
 */
const FPS = 30;

export const FLYLINE_TIMING = {
  /** The line leaves the first card here and grows for 22 frames. */
  lineAt: 10,
  growF: 22,
  /** After landing the tail evens out over 10 frames, then nothing moves. */
  settleF: 10,
  anchorF: 6,
  /** The cards rise in 0 and 4 frames apart, 22 frames each (relay recipe). */
  enterAt: [0, 4] as const,
  enterF: 22,
  enterRisePx: 40,
} as const;

/** The frame the head reaches the second card: its pulse, ring and glow all start on it. */
export const LAND_AT = FLYLINE_TIMING.lineAt + FLYLINE_TIMING.growF;

const outCubic = (t: number) => 1 - (1 - clamp01(t)) ** 3;
const outQuad = (t: number) => 1 - (1 - clamp01(t)) ** 2;
const snappy = cubicBezier(0.16, 1, 0.3, 1);
const swift = cubicBezier(0.4, 0, 0.2, 1);

export interface FlylineState {
  /** 0..1 entrance of the first and second card. */
  enter: [number, number];
  /** 0..1 how far along the arc the head is. */
  grow: number;
  /** True while the head and comet tail are drawn. */
  growing: boolean;
  /** True from the landing frame on. */
  landed: boolean;
  /** 0..1 the tail evening out after landing. */
  settle: number;
  /** 0..1 the start dot lighting up. */
  anchor: number;
  /** Landing card outline: up in 6 frames, down to 0.25 over 12. */
  pulse: number;
  /** 0..1 the impact ring, 14 frames. 1 means gone. */
  ring: number;
  /** Landing glow: lit in 8 frames, one surge of 5 up and 15 down. */
  lit: number;
  surge: number;
}

/** Everything that moves, at `seconds` into the block. */
export function flylineState(seconds: number): FlylineState {
  const f = seconds * FPS;
  const t = FLYLINE_TIMING;
  const enterOne = (at: number) => ramp(f, at, t.enterF, snappy);
  const pulse =
    f < LAND_AT
      ? 0
      : f <= LAND_AT + 6
        ? ramp(f, LAND_AT, 6, outCubic)
        : 1 - 0.75 * ramp(f, LAND_AT + 6, 12, outQuad);
  const surge =
    f < LAND_AT
      ? 0
      : f <= LAND_AT + 5
        ? ramp(f, LAND_AT, 5, easeOutSettle)
        : 1 - ramp(f, LAND_AT + 5, 15, swift);
  return {
    enter: [enterOne(t.enterAt[0]), enterOne(t.enterAt[1])],
    grow: f < t.lineAt ? 0 : ramp(f, t.lineAt, t.growF, outCubic),
    growing: f >= t.lineAt && f < LAND_AT,
    landed: f >= LAND_AT,
    settle: ramp(f, LAND_AT, t.settleF, outQuad),
    anchor: f < t.lineAt ? 0 : ramp(f, t.lineAt, t.anchorF, outCubic),
    pulse,
    ring: f < LAND_AT ? 0 : ramp(f, LAND_AT, 14, outCubic),
    lit: f < LAND_AT ? 0 : ramp(f, LAND_AT, 8, easeOutSettle),
    surge,
  };
}

/** Line segment brightness: dim at the tail, bright at the head, even once settled. */
export const segmentOpacity = (fromTail: number, settle: number): number => {
  const grad = 0.3 + 0.7 * fromTail * fromTail;
  return grad + (1 - grad) * settle;
};
