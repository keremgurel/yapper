import { clamp01, lerp, ramp } from "../../runtime/easing";
import { EASE } from "./relay-motion";

/**
 * The two drawn geometries, with no drawing in them. Technique and timing
 * from the word-relay-geometry card of video-shotcraft (Apache-2.0); sizes
 * are shrunk so the rings fit above the face on a 1080 wide frame.
 */

/** The dashed ring and its tick ring, from the recipe's 400 and 452. */
export const SPIN_R = 200;
export const TICK_R = 226;
const COMET_SEGMENTS = 16;
const COMET_STEP_DEG = 4;
const TICKS = 120;

/** First word: the ring grows from 0.4, overspins 160 degrees and brakes, then turns slowly for good. */
export function spinRing(f: number) {
  const grow = ramp(f, 0, 22, EASE.snappy);
  return {
    grow,
    scale: lerp(0.4, 1, grow),
    spin: -90 - 160 * (1 - grow) + f * 0.9,
    tickSpin: 40 * (1 - grow) - f * 0.35,
    /** The comet runs 7.5 degrees a frame, about eight times the ring. */
    head: -90 + f * 7.5 - 220 * (1 - grow),
    opacity: lerp(0.35, 1, grow),
  };
}

export interface ArcSegment {
  d: string;
  opacity: number;
  width: number;
}

/** A bright head and a tail of 16 short arcs that fade out behind it. */
export function cometSegments(headDeg: number, r = SPIN_R): ArcSegment[] {
  return Array.from({ length: COMET_SEGMENTS }, (_, k) => {
    const a0 = ((headDeg - k * COMET_STEP_DEG) * Math.PI) / 180;
    const a1 = ((headDeg - (k + 1) * COMET_STEP_DEG) * Math.PI) / 180;
    const p = (a: number) =>
      `${(r * Math.cos(a)).toFixed(2)} ${(r * Math.sin(a)).toFixed(2)}`;
    return {
      d: `M ${p(a0)} A ${r} ${r} 0 0 0 ${p(a1)}`,
      opacity: (1 - k / COMET_SEGMENTS) ** 1.6,
      width: 6 - k * 0.25,
    };
  });
}

/** 120 ticks, every tenth one long. */
export const TICK_MARKS = Array.from({ length: TICKS }, (_, k) => {
  const a = (k / TICKS) * Math.PI * 2;
  const long = k % 10 === 0;
  const r0 = TICK_R - (long ? 16 : 7);
  return {
    x1: r0 * Math.cos(a),
    y1: r0 * Math.sin(a),
    x2: TICK_R * Math.cos(a),
    y2: TICK_R * Math.sin(a),
    long,
  };
});

/** The three rings of the second word, from the recipe's 218 radius and 340 to 300 gap. */
export const LINK_R = 170;
const GAP_OPEN = 265;
const GAP_TIGHT = 234;

/**
 * Second word: three rings draw on 6 frames apart, close in from frame 92,
 * flash once as they lock, and four rivets pop where they cross.
 */
export function linkedRings(f: number, outF: number | null) {
  const tight = ramp(f, 92, 14, EASE.swift);
  const gap = lerp(GAP_OPEN, GAP_TIGHT, tight);
  const click = Math.sin(clamp01((f - 100) / 12) * Math.PI);
  const back = outF === null ? 0 : ramp(f, outF - 4, 12, EASE.exit);
  const rings = [-1, 0, 1].map((k, i) => {
    const grow = ramp(f, 58 + i * 6, 22, EASE.out);
    const trim = Math.max(0, grow - back);
    const x = k * gap;
    const a = -Math.PI / 2 + trim * Math.PI * 2;
    const tip =
      trim > 0.001 && grow < 1 ? 1 - clamp01((grow - 0.85) / 0.15) : 0;
    return {
      x,
      trim,
      tipX: x + Math.cos(a) * LINK_R,
      tipY: Math.sin(a) * LINK_R,
      tip,
    };
  });
  const h = Math.sqrt(Math.max(0, LINK_R ** 2 - (gap / 2) ** 2));
  const rivets = [-1, 1].flatMap((k) =>
    [-1, 1].map((sy) => ({
      x: (k * gap) / 2,
      y: sy * h,
      on: ramp(f, 100 + (k + 1) * 1.5 + (sy + 1), 10, EASE.overshoot),
    })),
  );
  return { gap, click, rings, rivets };
}
