import { lerp } from "../../runtime/easing";

/**
 * Where the cursor's tip is, in design pixels: on a curve from below and to
 * the right of the button onto it, then a short drift back the way it came.
 */
export function cursorPoint(
  sendX: number,
  sendY: number,
  travel: number,
  away: number,
): { x: number; y: number } {
  const start = { x: sendX + 280, y: sendY + 520 };
  const bend = { x: sendX + 330, y: sendY + 110 };
  const t = travel;
  const u = 1 - t;
  const x = u * u * start.x + 2 * u * t * bend.x + t * t * sendX;
  const y = u * u * start.y + 2 * u * t * bend.y + t * t * sendY;
  return { x: lerp(x, x + 110, away), y: lerp(y, y + 150, away) };
}
