import { lerp, ramp } from "../../runtime/easing";
import { EASE, IMPACT_AT, seeded } from "./timing";

const live = (frame: number, frames: number) =>
  frame >= IMPACT_AT && frame < IMPACT_AT + frames;

export interface RingPose {
  diameter: number;
  stroke: number;
  opacity: number;
  /** 0..1, how far the ring has spread, for the width of its glow. */
  spread: number;
  /** The white pressure band just inside the ring, from impact-burst-kit. */
  pressure: number;
}

/**
 * The shock ring, 120 to 1500 px across in 16 frames. It spreads on a fast
 * out curve but fades on plain time, otherwise it is gone as soon as it opens.
 */
export function ringPose(frame: number): RingPose | null {
  if (!live(frame, 16)) return null;
  const spread = ramp(frame, IMPACT_AT, 16, EASE.snappy);
  const lin = ramp(frame, IMPACT_AT, 16, EASE.linear);
  return {
    diameter: lerp(120, 1500, spread),
    stroke: lerp(9, 1.5, spread),
    opacity:
      lin < 0.6 ? lerp(1, 0.65, lin / 0.6) : lerp(0.65, 0, (lin - 0.6) / 0.4),
    spread,
    pressure: 0.4 * (1 - lin),
  };
}

const SHARDS = Array.from({ length: 14 }, (_, i) => ({
  angle: (i / 14) * Math.PI * 2 + (seeded(i + 3) - 0.5) * 0.5,
  dist: 280 + seeded(i + 11) * 300,
  size: 22 + seeded(i + 23) * 26,
  spin: (seeded(i + 31) - 0.5) * 620,
  accent: i % 3 === 0,
  soft: i % 4 === 0,
  polygon: [0, 1, 2, 3]
    .map((k) => {
      const r = (j: number) => 30 + seeded(i * j + k) * 20;
      const x = 50 + Math.cos(k * 1.7 + i) * r(4);
      const y = 50 + Math.sin(k * 1.7 + i) * r(5);
      return `${x.toFixed(0)}% ${y.toFixed(0)}%`;
    })
    .join(", "),
}));

export interface ShardPose {
  x: number;
  y: number;
  size: number;
  rotateDeg: number;
  /** Turning over: 1 face on, near 0 edge on. */
  flip: number;
  opacity: number;
  accent: boolean;
  soft: boolean;
  polygon: string;
}

/**
 * Fourteen glass and gold shards thrown out from the card's edge, first
 * outward, then falling, spinning and turning over, gone in 20 frames.
 * `edgeX` and `edgeY` are how far from the middle of the card they start.
 */
export function shardPoses(
  frame: number,
  edgeX: number,
  edgeY: number,
): ShardPose[] {
  if (!live(frame, 20)) return [];
  const t = ramp(frame, IMPACT_AT, 20);
  const lin = ramp(frame, IMPACT_AT, 20, EASE.linear);
  return SHARDS.map((s, i) => ({
    x: Math.cos(s.angle) * (edgeX + s.dist * t),
    y: Math.sin(s.angle) * (edgeY + s.dist * 0.75 * t) + 260 * lin * lin,
    size: s.size * (1 - 0.55 * lin),
    rotateDeg: s.spin * t,
    flip: Math.max(0.15, Math.abs(Math.cos(lin * Math.PI * 1.6 + i))),
    opacity: lin < 0.7 ? 1 : 1 - (lin - 0.7) / 0.3,
    accent: s.accent,
    soft: s.soft,
    polygon: s.polygon,
  }));
}

const SPARKS = Array.from({ length: 16 }, (_, i) => ({
  angle: (i / 16) * Math.PI * 2 + (seeded(i + 61) - 0.5) * 0.4,
  dist: 360 + seeded(i + 71) * 320,
  len: 40 + seeded(i + 81) * 50,
}));

export interface SparkPose {
  x: number;
  y: number;
  length: number;
  angleDeg: number;
  opacity: number;
}

/** Sixteen thin bright streaks along the radius, gone in 10 frames. */
export function sparkPoses(frame: number): SparkPose[] {
  if (!live(frame, 10)) return [];
  const t = ramp(frame, IMPACT_AT, 10, EASE.spark);
  const lin = ramp(frame, IMPACT_AT, 10, EASE.linear);
  return SPARKS.map((s) => {
    const r = 160 + s.dist * t;
    return {
      x: Math.cos(s.angle) * r,
      y: Math.sin(s.angle) * r * 0.8,
      length: s.len * (1 - lin) + 6,
      angleDeg: (s.angle * 180) / Math.PI,
      opacity: 1 - lin,
    };
  });
}
