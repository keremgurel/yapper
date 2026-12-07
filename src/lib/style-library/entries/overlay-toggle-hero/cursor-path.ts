import { lerp, ramp } from "../../runtime/easing";
import { clickPoint } from "./toggle-layout";
import { outCubic } from "./toggle-motion";
import { lastLanding, type TogglePlan } from "./toggle-plan";

/** The first pointer slide: 24 frames from frame 20, ease-out, from off frame. */
const ENTER_AT = 20;
const ENTER_FRAMES = 24;
/** Between presses it glides 18 frames and lands 4 before the next click. */
const GLIDE_FRAMES = 18;
/** The recipe's start sits 810 px right and 610 px below the click, scaled to the tall frame. */
const ENTER_DX = 720;
const ENTER_DY = 540;
/** After the last landing it stays a second, then fades over 10 frames. */
const LINGER = 30;

export interface CursorPose {
  x: number;
  y: number;
  opacity: number;
}

/** Where the pointer's tip is, on the frame. */
export function cursorTip(
  f: number,
  plan: TogglePlan,
  top: number,
): CursorPose | null {
  if (plan.presses.length === 0 || f < ENTER_AT) return null;
  const targets = plan.presses.map((p) => clickPoint(p.to, plan.count, top));
  const first = targets[0];
  const from = {
    x: Math.max(first.x + ENTER_DX, 1080 + 40),
    y: first.y + ENTER_DY,
  };
  const enter = ramp(f, ENTER_AT, ENTER_FRAMES, outCubic);
  let x = lerp(from.x, first.x, enter);
  let y = lerp(from.y, first.y, enter);
  for (let i = 1; i < targets.length; i += 1) {
    const start = plan.presses[i].click - 4 - GLIDE_FRAMES;
    const glide = ramp(f, start, GLIDE_FRAMES, outCubic);
    x = lerp(x, targets[i].x, glide);
    y = lerp(y, targets[i].y, glide);
  }
  const fadeAt = lastLanding(plan) + LINGER;
  const opacity = 1 - ramp(f, fadeAt, 10, outCubic);
  return opacity <= 0.001 ? null : { x, y, opacity };
}
