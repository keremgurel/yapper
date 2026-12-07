import { clamp01, lerp, ramp } from "../../runtime/easing";
import {
  INNER_W,
  INNER_X,
  ROW_H,
  ROW_RADIUS,
  CARD_RADIUS,
  rowTop,
} from "./checklist-layout";
import {
  LAND_AFTER,
  LIFT_FRAMES,
  type ChecklistTimeline,
} from "./checklist-timeline";
import { flightAt, flightVelocity } from "./flight";

const linear = clamp01;

export interface CardPose {
  left: number;
  top: number;
  w: number;
  h: number;
  rotateDeg: number;
  /** The landing squash, 1 at rest. */
  scaleY: number;
  radius: number;
  /** How high the shadow says it is, in pixels. */
  elevation: number;
  /** The row face fades out early, the card face fades in late; never both at once. */
  rowOpacity: number;
  cardOpacity: number;
  /** How far the colour has moved from row to card, 0..1. */
  morph: number;
  vx: number;
  vy: number;
}

/** The moving piece for row `index` at `frame`, or null before it lifts. */
export function cardPose(
  frame: number,
  index: number,
  count: number,
  timeline: ChecklistTimeline,
): CardPose | null {
  const liftAt = timeline.liftAt[index];
  if (frame < liftAt) return null;
  const flyAt = timeline.flyAt[index];
  const flying = frame >= flyAt;

  if (!flying) {
    // The lift: 2% bigger and a deeper shadow over 4 frames, in place.
    const pre = ramp(frame, liftAt, LIFT_FRAMES);
    const w = INNER_W * (1 + 0.02 * pre);
    const h = ROW_H * (1 + 0.02 * pre);
    return {
      left: INNER_X + INNER_W / 2 - w / 2,
      top: rowTop(index) + ROW_H / 2 - h / 2,
      w,
      h,
      rotateDeg: 0,
      scaleY: 1,
      radius: ROW_RADIUS,
      elevation: 4 + 10 * pre,
      rowOpacity: 1,
      cardOpacity: 0,
      morph: 0,
      vx: 0,
      vy: 0,
    };
  }

  const g = flightAt(frame, index, count, flyAt);
  const landF = flyAt + LAND_AFTER;
  const squash = 1 - 0.03 * Math.sin(Math.PI * clamp01((frame - landF) / 6));
  const landed = g.u > 0.96;
  const { vx, vy } = flightVelocity(frame, index, count, flyAt);
  return {
    left: g.cx - g.w / 2,
    top: g.cy - g.h / 2,
    w: g.w,
    h: g.h,
    rotateDeg: g.rotateDeg,
    scaleY: squash,
    radius: lerp(ROW_RADIUS, CARD_RADIUS, clamp01(g.us)),
    elevation: 8 + 46 * g.arc + (landed ? 0 : 6),
    rowOpacity: 1 - ramp(g.us, 0.08, 0.32, linear),
    cardOpacity: ramp(g.us, 0.5, 0.3, linear),
    morph: clamp01(g.us),
    vx,
    vy,
  };
}
