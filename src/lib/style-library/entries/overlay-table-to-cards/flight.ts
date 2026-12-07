import { clamp01, lerp } from "../../runtime/easing";
import { springAt } from "../../runtime/spring";
import { FPS } from "./checklist-timeline";
import {
  CARD_H,
  INNER_W,
  INNER_X,
  ROW_H,
  cardSpot,
  cardWidth,
  rowTop,
} from "./checklist-layout";

/** The recipe's flight spring. */
const FLY = { damping: 17, stiffness: 95, mass: 0.9 };
/** Width and height arrive 3 frames after the position: the body leads, the shape follows. */
const SHAPE_LAG = 3;
/**
 * How far the arc's middle rises above the higher end. The recipe lifts 220 px
 * over a flight twice as long; 130 keeps the same curve and stays under the chin.
 */
export const ARC_LIFT = 130;

const flyU = (frame: number, flyAt: number): number =>
  frame < flyAt ? 0 : springAt((frame - flyAt) / FPS, FLY);

export interface FlightGeometry {
  /** Spring progress of the position, may pass 1 briefly. */
  u: number;
  /** Spring progress of the size, 3 frames behind. */
  us: number;
  cx: number;
  cy: number;
  w: number;
  h: number;
  rotateDeg: number;
  /** 0 at both ends, 1 at the top of the arc. */
  arc: number;
}

/**
 * Where row `index` is while it flies: its centre on a quadratic curve from
 * the list to its spot on the board, its size easing from row to card.
 * Past the end the spring's overshoot carries on along the landing direction.
 */
export function flightAt(
  frame: number,
  index: number,
  count: number,
  flyAt: number,
): FlightGeometry {
  const u = flyU(frame, flyAt);
  const us = flyU(frame - SHAPE_LAG, flyAt);
  const spot = cardSpot(index, count);
  const cw = cardWidth(count);
  const sx = INNER_X + INNER_W / 2;
  const sy = rowTop(index) + ROW_H / 2;
  const ex = spot.x + cw / 2;
  const ey = spot.y + CARD_H / 2;
  const mx = (sx + ex) / 2;
  const my = Math.min(sy, ey) - ARC_LIFT;
  const q = clamp01(u);
  const over = u - q;
  const cx =
    (1 - q) ** 2 * sx +
    2 * (1 - q) * q * mx +
    q * q * ex +
    over * (ex - mx) * 0.6;
  const cy =
    (1 - q) ** 2 * sy +
    2 * (1 - q) * q * my +
    q * q * ey +
    over * (ey - my) * 0.6;
  return {
    u,
    us,
    cx,
    cy,
    w: lerp(INNER_W, cw, us),
    h: lerp(ROW_H, CARD_H, us),
    rotateDeg: spot.rotateDeg * u,
    arc: Math.sin(Math.PI * q),
  };
}

/** Speed of the flight in pixels per frame, for the motion blur. */
export function flightVelocity(
  frame: number,
  index: number,
  count: number,
  flyAt: number,
): { vx: number; vy: number } {
  if (frame < flyAt) return { vx: 0, vy: 0 };
  const a = flightAt(frame - 0.5, index, count, flyAt);
  const b = flightAt(frame + 0.5, index, count, flyAt);
  return { vx: b.cx - a.cx, vy: b.cy - a.cy };
}
