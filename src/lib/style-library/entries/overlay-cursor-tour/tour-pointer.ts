import { cubicBezier, lerp, ramp } from "../../runtime/easing";
import { springAt } from "../../runtime/spring";
import { PAGE } from "./tour-camera";
import { FPS, type TourTimeline } from "./tour-timeline";

const swift = cubicBezier(0.4, 0, 0.2, 1);
const snappy = cubicBezier(0.16, 1, 0.3, 1);
const overshoot = cubicBezier(0.34, 1.45, 0.64, 1);

/** Where the pointer waits on the whole page before the first stop. */
const POINTER_START = { x: PAGE.width / 2 + 40, y: PAGE.height / 2 + 80 };

/**
 * The pointer in world pixels at frame `f`. It leaves for each stop 2 frames
 * before the camera and gets there in 16, on a light arc square to its path
 * that is flat at both ends.
 */
export function pointerAt(
  f: number,
  targets: readonly { x: number; y: number }[],
  timeline: TourTimeline,
): { x: number; y: number } {
  let { x, y } = POINTER_START;
  targets.forEach((to, k) => {
    const u = ramp(f, timeline.legStart(k), 16, swift);
    const dx = to.x - x;
    const dy = to.y - y;
    const len = Math.max(1, Math.hypot(dx, dy));
    const bow = Math.sin(Math.PI * u) * Math.min(90, len * 0.12);
    const nx = lerp(x, to.x, u) + (-dy / len) * bow;
    const ny = lerp(y, to.y, u) + (dx / len) * bow;
    x = nx;
    y = ny;
  });
  return { x, y };
}

export interface ClickState {
  /** 0..1, how far the pointer is pressed in. */
  press: number;
  /** 0..1 through the ripple, or -1 when none is showing. */
  ripple: number;
}

/** Each click presses in over 3 frames, springs back with an overshoot, and sends one 18-frame ripple. */
export function clickAt(f: number, timeline: TourTimeline): ClickState {
  let press = 0;
  let ripple = -1;
  for (let k = 0; k < timeline.count; k += 1) {
    const pf = f - timeline.clickAt(k);
    if (pf > -2 && pf < 8) {
      press = Math.max(
        press,
        pf < 1 ? ramp(pf, -2, 3, swift) : 1 - ramp(pf, 1, 6, overshoot),
      );
    }
    if (pf >= 0 && pf < 18) ripple = pf / 18;
  }
  return { press, ripple };
}

export interface StopResponse {
  /** 0..1, the light on the clicked area. */
  spot: number;
  /** The callout's spring, overshooting past 1 once. */
  callout: number;
  /** 0..1, the stem from the stop down to its callout. */
  stem: number;
  /** The numbered pin left on the page, on its spring. Stays after the tour leaves. */
  pin: number;
}

const springFrom = (
  f: number,
  at: number,
  damping: number,
  stiffness: number,
) => (f < at ? 0 : springAt((f - at) / FPS, { damping, stiffness }));

/** How stop `k` answers its click at frame `f`, and fades when the tour moves on. */
export function stopResponse(
  f: number,
  k: number,
  timeline: TourTimeline,
): StopResponse {
  const click = timeline.clickAt(k);
  const leaving = 1 - ramp(f, timeline.leaveAt(k), 6, snappy);
  return {
    spot: ramp(f, click + 2, 16, snappy) * leaving,
    callout: springFrom(f, click + 2, 14, 210) * leaving,
    stem: ramp(f, click + 2, 12, snappy) * leaving,
    pin: springFrom(f, click + 1, 16, 240),
  };
}
