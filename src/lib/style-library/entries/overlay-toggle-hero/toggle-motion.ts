import { clamp01, ramp } from "../../runtime/easing";
import { springAt } from "../../runtime/spring";
import type { TogglePlan } from "./toggle-plan";

/**
 * The segmented-thumb-hero recipe of video-shotcraft (Apache-2.0) as plain
 * numbers, read in frames at 30 fps. Positions are in segments: 0 is the
 * first segment, 1 the second.
 */
export const FPS = 30;

export const outCubic = (t: number) => 1 - (1 - clamp01(t)) ** 3;
const outQuad = (t: number) => 1 - (1 - clamp01(t)) ** 2;
const outQuart = (t: number) => 1 - (1 - clamp01(t)) ** 4;
const inCubic = (t: number) => clamp01(t) ** 3;

/** The control floats up 200 px on a spring (damping 14, stiffness 120, mass 0.9). */
export const floatIn = (f: number) =>
  springAt(f / FPS, { damping: 14, stiffness: 120, mass: 0.9 });

/** A 1.5% overshoot that rings out over 6 frames after the thumb lands. */
function settle(f: number, end: number): number {
  if (f < end) return 0;
  const t = Math.min(1, (f - end) / 6);
  return 0.015 * Math.sin(t * Math.PI) * (1 - t);
}

const slide = (f: number, start: number, ease: (t: number) => number) =>
  ramp(f, start, 8, ease);

export interface ThumbEdges {
  /** Left and right edges in segments, so the thumb spans right - left. */
  left: number;
  right: number;
  /** Where the thumb's middle is on the main curve, for label colour. */
  center: number;
}

/**
 * The leading edge runs ahead on a quartic, the trailing edge follows on a
 * quadratic, so the thumb stretches about 10% while it slides and closes up
 * as it lands.
 */
export function thumbEdges(f: number, plan: TogglePlan): ThumbEdges {
  let left = plan.start;
  let right = plan.start + 1;
  let center = plan.start + 0.5;
  for (const press of plan.presses) {
    const dir = press.to - press.from;
    const lead =
      slide(f, press.slideStart, outQuart) + settle(f, press.slideEnd);
    const trail =
      slide(f, press.slideStart, outQuad) + settle(f, press.slideEnd);
    left += dir * (dir > 0 ? trail : lead);
    right += dir * (dir > 0 ? lead : trail);
    center += dir * slide(f, press.slideStart, outCubic);
  }
  return { left, right, center };
}

/** Segments per frame on the main curve, for the speed blur. */
export const thumbVelocity = (f: number, plan: TogglePlan) =>
  thumbEdges(f + 0.5, plan).center - thumbEdges(f - 0.5, plan).center;

/** How picked a segment's word looks, following the thumb, not jumping at halfway. */
export function labelActive(center: number, index: number): number {
  const distance = Math.abs(center - (index + 0.5));
  return clamp01((1 - distance - 0.2) / 0.6);
}

/**
 * The tick beside a word. The old one shrinks over 6 frames on an ease-in as
 * the slide starts; the new one springs up (damping 10, stiffness 220, mass
 * 0.6) the frame the thumb lands.
 */
export function iconScale(f: number, plan: TogglePlan, index: number): number {
  let scale = index === plan.start ? 1 : 0;
  for (const press of plan.presses) {
    if (press.to === index && f >= press.slideEnd) {
      scale = springAt((f - press.slideEnd) / FPS, {
        damping: 10,
        stiffness: 220,
        mass: 0.6,
      });
    }
    if (press.from === index) {
      scale *= 1 - ramp(f, press.slideStart, 6, inCubic);
    }
  }
  return scale;
}

/** The pointer presses down over 3 frames and comes back over 4. */
export function pressAmount(f: number, plan: TogglePlan): number {
  for (const { click } of plan.presses) {
    if (f >= click && f < click + 3) return (f - click) / 3;
    if (f >= click + 3 && f < click + 7) return 1 - (f - click - 3) / 4;
  }
  return 0;
}

/** The ring the click leaves: 0..1 over 12 frames on an ease-out, null when none shows. */
export function rippleAt(
  f: number,
  plan: TogglePlan,
): { t: number; press: number } | null {
  for (let i = plan.presses.length - 1; i >= 0; i -= 1) {
    const t = ramp(f, plan.presses[i].click, 12, outQuad);
    if (t > 0 && t < 1) return { t, press: i };
  }
  return null;
}
