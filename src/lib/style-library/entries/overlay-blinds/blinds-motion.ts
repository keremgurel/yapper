import { ramp, stagger } from "../../runtime/easing";
import { springAt } from "../../runtime/spring";

/**
 * The slat wave as plain numbers, in frames at 30 fps like the recipe it
 * comes from. Each slat turns a full 360 degrees around its own horizontal
 * axis in two springs: 0 to 180 closes it (its coloured face swings in), and
 * 180 to 360 opens it again. The face is only drawn while it looks forward,
 * between 90 and 270, so the block is clear at both ends.
 */
export const FPS = 30;
/** First slat of the closing wave starts here, so frame 0 is clear. */
export const CLOSE_AT = 4;
/** Frames between the first and the last slat starting, for any count. */
export const WAVE_SPAN = 28;
/** Frames a slat needs after its start before the next wave may take it. */
const MIN_CLOSED = 14;
/** The last opening slat starts this long before the end, so it is gone in time. */
const OPEN_TAIL = 12;
const FLIP = { damping: 13, stiffness: 75 };

/** Slower first, faster later: the wave speeds up as it travels. */
const waveEase = (t: number) => Math.pow(Math.max(0, t), 0.78);

export interface BlindsTimeline {
  closeStarts: number[];
  openStarts: number[];
}

/** When each of `count` slats starts closing and opening, for a block `durationS` long. */
export function blindsTimeline(
  count: number,
  durationS: number,
): BlindsTimeline {
  const end = durationS * FPS;
  // A block too short for two full waves runs both waves tighter.
  const span = Math.max(
    0,
    Math.min(WAVE_SPAN, (end - CLOSE_AT - OPEN_TAIL - MIN_CLOSED) / 2),
  );
  const offsets = Array.from({ length: count }, (_, i) =>
    stagger(i, count, span, waveEase),
  );
  const openAt = end - OPEN_TAIL - span;
  const closeStarts = offsets.map((o) => CLOSE_AT + o);
  const openStarts = offsets.map((o, i) =>
    Math.max(openAt + o, closeStarts[i] + MIN_CLOSED),
  );
  return { closeStarts, openStarts };
}

/** The angle of slat `index` at frame `f`, 0 to 360 plus a little spring overshoot. */
export function slatAngle(f: number, index: number, t: BlindsTimeline): number {
  const close = t.closeStarts[index];
  const open = t.openStarts[index];
  if (f < close) return 0;
  if (f < open) return 180 * springAt((f - close) / FPS, FLIP);
  return 180 + 180 * springAt((f - open) / FPS, FLIP);
}

/** Whether the coloured face looks forward at this angle. */
export const faceVisible = (angle: number): boolean =>
  angle > 90 && angle < 270;

/**
 * Light on a slat turned `tilt` degrees away from flat (0 to 90): it darkens
 * with the sine of the turn and catches a glint near 35 degrees.
 */
export function faceLight(tilt: number): {
  shade: number;
  glint: number;
  edge: number;
} {
  const r = (Math.min(90, Math.abs(tilt)) * Math.PI) / 180;
  const shade = 0.5 * Math.sin(r);
  const glint =
    0.22 *
    Math.max(0, Math.cos((Math.abs(tilt) - 35) * (Math.PI / 70))) *
    Math.sin(Math.min(Math.PI, r * 2));
  return { shade, glint, edge: 0.7 * Math.sin(r) };
}

/** A slight push in while the wave runs, settling back to 1 once it is closed. */
export function pushScale(f: number, t: BlindsTimeline): number {
  const last = t.closeStarts[t.closeStarts.length - 1] ?? CLOSE_AT;
  return 1 + 0.014 * ramp(f, CLOSE_AT, 26) * (1 - ramp(f, last + 8, 34));
}
