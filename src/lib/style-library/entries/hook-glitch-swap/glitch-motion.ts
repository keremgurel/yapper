import { clamp01, cubicBezier, ramp } from "../../runtime/easing";
import { springAt } from "../../runtime/spring";

/**
 * When each ending shows, when the glitches between them fire, and what a
 * glitch frame looks like. Everything is counted in whole frames at 30 fps
 * and drawn from a seeded hash, so a frame always looks the same.
 */

const FPS = 30;
export const LEAD_IN_S = 0.45;
/** The first ending glitches on as the lead settles. */
const FIRST_AT_F = 12;
/** Each ending holds this many frames before the next glitch. */
const HOLD_F = 11;
const GLITCH_F = 4;
/** The last glitch, into the real answer, runs a little longer and harder. */
const FINAL_GLITCH_F = 6;
const SNAP_SPRING = { damping: 13, stiffness: 260 };
const SNAP_FROM = 1.1;

const leadEase = cubicBezier(0.22, 1, 0.36, 1);

export interface Glitch {
  /** The ending before and after this glitch; `from` is -1 for the first one coming on. */
  from: number;
  to: number;
  /** Frame inside the glitch, from 0. */
  frame: number;
  length: number;
  /** Which glitch this is, for the seed. */
  cut: number;
  final: boolean;
}

export interface SwapState {
  /** The ending shown when not glitching, -1 before the first. */
  word: number;
  glitch: Glitch | null;
  /** Seconds since the last ending landed clean, or -1 before that. */
  landedS: number;
}

/** The frame each glitch starts on, for `count` endings. */
export function glitchStarts(count: number): number[] {
  const starts: number[] = [];
  let at = FIRST_AT_F;
  for (let i = 0; i < count; i += 1) {
    starts.push(at);
    at += (i === count - 1 ? FINAL_GLITCH_F : GLITCH_F) + HOLD_F;
  }
  return starts;
}

const lengthOf = (i: number, count: number): number =>
  i === count - 1 && count > 1 ? FINAL_GLITCH_F : GLITCH_F;

export function swapState(time: number, count: number): SwapState {
  const frame = Math.floor(time * FPS + 1e-6);
  const starts = glitchStarts(count);
  let word = -1;
  for (let i = 0; i < count; i += 1) {
    const length = lengthOf(i, count);
    if (frame >= starts[i] && frame < starts[i] + length) {
      return {
        word: i - 1,
        glitch: {
          from: i - 1,
          to: i,
          frame: frame - starts[i],
          length,
          cut: i,
          final: i === count - 1,
        },
        landedS: -1,
      };
    }
    if (frame >= starts[i] + length) word = i;
  }
  const last = count - 1;
  const landedAt = (starts[last] + lengthOf(last, count)) / FPS;
  return { word, glitch: null, landedS: word === last ? time - landedAt : -1 };
}

/** The final word's scale after it lands: a quick spring down from a little big. */
export const snapScale = (landedS: number): number =>
  landedS < 0
    ? 1
    : SNAP_FROM + (1 - SNAP_FROM) * springAt(landedS, SNAP_SPRING);

export const leadIn = (time: number): number =>
  ramp(time, 0, LEAD_IN_S, leadEase);

/** A repeatable 0..1 number for a glitch frame and a slot in it. */
export function hash(a: number, b: number, c: number): number {
  let h = (a * 374761393 + b * 668265263 + c * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

export interface GlitchSlice {
  /** Top and bottom of the slice, as shares of the word's height. */
  top: number;
  bottom: number;
  /** Sideways shift in ems. */
  dx: number;
}

export interface GlitchFrame {
  /** True when this frame shows the new ending, false for the old one. */
  showNew: boolean;
  /** Red and cyan copies pushed apart by this much, in ems. */
  split: number;
  slices: GlitchSlice[];
  /** The whole word's sideways jolt, in ems. */
  jolt: number;
}

/**
 * One frame of a glitch. Strongest in its middle, calmer at both ends, and
 * leaning more to the new ending the further it runs.
 */
export function glitchFrame(glitch: Glitch): GlitchFrame {
  const { frame, length, cut, final } = glitch;
  const t = length <= 1 ? 1 : frame / (length - 1);
  const energy =
    (final ? 1 : 0.75) *
    (0.45 + 0.55 * Math.sin(Math.PI * clamp01(0.15 + 0.7 * t)));
  const r = (slot: number) => hash(cut, frame, slot);
  const showNew =
    glitch.from < 0 || frame === length - 1 || r(0) < 0.25 + 0.6 * t;
  const bands = 3 + Math.floor(r(1) * 3);
  const slices: GlitchSlice[] = [];
  let top = 0;
  for (let i = 0; i < bands; i += 1) {
    const bottom =
      i === bands - 1 ? 1 : Math.min(0.95, top + (0.12 + r(10 + i) * 0.4));
    const big = r(20 + i) < 0.3;
    const dx = (r(30 + i) - 0.5) * 2 * energy * (big ? 0.32 : 0.08);
    slices.push({ top, bottom, dx });
    top = bottom;
    if (top >= 0.95) break;
  }
  if (slices[slices.length - 1].bottom < 1)
    slices[slices.length - 1].bottom = 1;
  return {
    showNew,
    split: energy * (0.035 + r(2) * 0.05),
    slices,
    jolt: (r(3) - 0.5) * 0.06 * energy,
  };
}
