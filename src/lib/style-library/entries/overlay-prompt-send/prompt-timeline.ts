import {
  clamp01,
  cubicBezier,
  easeOutSettle,
  lerp,
  ramp,
} from "../../runtime/easing";

/**
 * The prompt-and-send timeline, with no drawing in it: the box lands, the
 * prompt types in, the camera pushes in on the send button, a cursor glides
 * over and clicks it, a small burst goes off, and the camera pulls back to
 * the whole box, now sending. Ported in spirit from 6.9 to 10.8 s of the
 * Bolt launch video.
 */
const inOut = cubicBezier(0.65, 0, 0.35, 1);

export const TYPE_AT = 0.62;
/** Characters a second: quick enough to feel typed by a person who knows what they want. */
const CHARS_PER_S = 30;
const PUSH_S = 0.75;
const CURSOR_S = 0.7;
const PULL_S = 0.7;

export interface Beats {
  typedEnd: number;
  pushAt: number;
  cursorAt: number;
  clickAt: number;
  pullAt: number;
}

export function beats(length: number): Beats {
  const typedEnd = TYPE_AT + length / CHARS_PER_S;
  const pushAt = typedEnd + 0.15;
  const cursorAt = pushAt + 0.2;
  const clickAt = cursorAt + CURSOR_S + 0.08;
  return { typedEnd, pushAt, cursorAt, clickAt, pullAt: clickAt + 0.38 };
}

export interface BoxPose {
  opacity: number;
  scale: number;
  rise: number;
  blur: number;
}

/** The box: up out of soft focus, 6% too big, in half a second. */
export function boxPose(time: number): BoxPose {
  const p = ramp(time, 0, 0.55, easeOutSettle);
  return {
    opacity: clamp01(p * 1.6),
    scale: lerp(1.06, 1, p),
    rise: 36 * (1 - p),
    blur: 12 * (1 - p),
  };
}

export function typedCount(time: number, length: number): number {
  return Math.min(
    length,
    Math.max(0, Math.floor((time - TYPE_AT) * CHARS_PER_S + 1e-6)),
  );
}

/** The caret blinks while it waits, stays solid while typing, and goes after the click. */
export function caretOpacity(time: number, b: Beats): number {
  if (time < 0.3 || time > b.clickAt) return 0;
  if (time >= TYPE_AT && time <= b.typedEnd + 0.1) return 1;
  return Math.cos(((time - 0.3) / 0.53) * Math.PI * 2) > -0.2 ? 1 : 0;
}

/** The camera: 1 at rest, `depth` at the closest, pushing in after typing and pulling back after the click. */
export function cameraScale(time: number, b: Beats, depth: number): number {
  const into = ramp(time, b.pushAt, PUSH_S, inOut);
  const back = ramp(time, b.pullAt, PULL_S, inOut);
  return 1 + (depth - 1) * into * (1 - back);
}

export interface CursorPose {
  /** 0 off screen at the start of its glide, 1 on the button. */
  travel: number;
  /** 0 on the button, 1 drifted away after the click. */
  away: number;
  press: number;
  opacity: number;
}

/** The cursor glides in on a long settle, presses for a beat, then drifts off as the camera pulls back. */
export function cursorPose(time: number, b: Beats): CursorPose {
  const travel = ramp(
    time,
    b.cursorAt,
    CURSOR_S,
    cubicBezier(0.2, 0.9, 0.3, 1),
  );
  const away = ramp(time, b.pullAt + 0.1, 0.45, (t) => t * t);
  return {
    travel,
    away,
    press: pressAt(time, b),
    opacity: ramp(time, b.cursorAt, 0.15, clamp01) * (1 - away),
  };
}

/** The click: down in 70 ms, up over 200 ms. */
export function pressAt(time: number, b: Beats): number {
  return (
    ramp(time, b.clickAt, 0.07, clamp01) *
    (1 - ramp(time, b.clickAt + 0.09, 0.2, easeOutSettle))
  );
}

/** 0 until the click lands, then 0 to 1 over the burst. */
export const burstAt = (time: number, b: Beats): number =>
  time < b.clickAt + 0.03 ? 0 : ramp(time, b.clickAt + 0.03, 0.55, clamp01);

/** The send arrow turning into the stop square once the prompt is sent. */
export const sentAt = (time: number, b: Beats): number =>
  ramp(time, b.clickAt + 0.12, 0.3, easeOutSettle);
