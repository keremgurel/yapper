import {
  clamp01,
  cubicBezier,
  easeOutSettle,
  lerp,
  ramp,
} from "../../runtime/easing";
import { springAt } from "../../runtime/spring";
import type { Point, WatcherPlaces } from "./crowd-layout";

/** Every time here is a frame at 30 fps, as on the recipe card. */
export const FPS = 30;
export const RECIPE_FRAMES = 156;

/** Arrival frames of the four watchers, then the typist. */
export const DELAYS = [2, 7, 11, 16];
export const TYPIST_DELAY = 22;
/** Each person's drift phase, so no two swing together. */
export const PHASES = [0, 1.7, 3.1, 4.4];
const TYPIST_PHASE_X = 1;

const TYPE_START = 48;
const GATHER_AT = 98;
const GATHER_FRAMES = 28;
const easeSmooth = cubicBezier(0.65, 0, 0.35, 1);

const mulberry32 = (seed: number) => () => {
  let t = (seed += 0x6d2b79f5);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/**
 * The frame each letter appears on: 1.6 to 2.4 frames a letter with a fixed
 * jitter, and 0.9 frames more after a space, like a hand typing.
 */
export function typingSchedule(text: string): number[] {
  const random = mulberry32(41);
  const at: number[] = [];
  let f = TYPE_START;
  for (const ch of text) {
    at.push(f);
    f += 1.6 + random() * 0.8 + (ch === " " ? 0.9 : 0);
  }
  return at;
}

/** Two sines at different speeds per axis: reads as a hand, not a pendulum. */
export function drift(f: number, phase: number): Point {
  return [
    Math.sin(f * 0.055 + phase) * 40 + Math.sin(f * 0.021 + phase * 2) * 26,
    Math.cos(f * 0.047 + phase * 1.3) * 32 + Math.cos(f * 0.017 + phase) * 20,
  ];
}

export const gatherAt = (f: number): number =>
  ramp(f, GATHER_AT, GATHER_FRAMES, easeSmooth);

/** A watcher's tip: springs in, drifts, then gathers keeping a quarter of its drift. */
export function watcherAt(
  f: number,
  slot: number,
  places: WatcherPlaces,
): Point {
  const delay = DELAYS[slot];
  const s = springAt((f - delay) / FPS, {
    damping: 15,
    stiffness: 80,
    mass: 0.9,
  });
  const settled = clamp01((f - delay - 20) / 12);
  const g = gatherAt(f);
  const [dx, dy] = drift(f, PHASES[slot]);
  const x = lerp(places.from[0], places.home[0], s) + dx * settled * (1 - g);
  const y = lerp(places.from[1], places.home[1], s) + dy * settled * (1 - g);
  return [
    lerp(x, places.gather[0] + dx * 0.25, g),
    lerp(y, places.gather[1] + dy * 0.25, g),
  ];
}

/** Name tags fade up 10 frames after the arrow starts, as it slows down. */
export const badgeAt = (f: number, delay: number, lag = 10): number =>
  ramp(f, delay + lag, 12, easeOutSettle);

/** A face in the card's row pops in 8 frames after its person sets off. */
export const avatarPopAt = (f: number, delay: number): number =>
  springAt((f - delay - 8) / FPS, { damping: 15, stiffness: 190 });

/**
 * The typist's offset from the insertion point. It flies in, holds still
 * while typing so the arrow tracks the caret, then drifts again a little.
 */
export function typistOffset(
  f: number,
  from: Point,
  anchor: Point,
  typeEnd: number,
): Point {
  const s = springAt((f - TYPIST_DELAY) / FPS, {
    damping: 16,
    stiffness: 70,
    mass: 1,
  });
  const hold = clamp01((f - 40) / 8);
  const after =
    f < typeEnd + 6 ? 1 : 1 - clamp01((f - typeEnd - 6) / 14) * 0.75;
  const free = 1 - hold * after;
  return [
    (from[0] - anchor[0]) * (1 - s) +
      12 +
      Math.sin(f * 0.06 + TYPIST_PHASE_X) * 18 * free,
    (from[1] - anchor[1]) * (1 - s) - 8 + Math.cos(f * 0.05) * 14 * free,
  ];
}

/** How many letters show, and how far the card has turned to done. */
export function typingState(f: number, schedule: number[]) {
  const typed = schedule.filter((t) => f >= t).length;
  const end = schedule.length ? schedule[schedule.length - 1] : TYPE_START;
  const caretOn = typed < schedule.length || Math.floor(f / 9) % 2 === 0;
  return {
    typed,
    end,
    caretVisible: f >= TYPE_START - 6 && caretOn,
    done: ramp(f, end + 2, 8, easeOutSettle),
  };
}
