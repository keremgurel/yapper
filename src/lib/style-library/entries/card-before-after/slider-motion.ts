import {
  clamp01,
  cubicBezier,
  easeOutSettle,
  lerp,
  ramp,
} from "../../runtime/easing";

/**
 * The before-after-slider-scrub recipe of video-shotcraft (Apache-2.0) as
 * plain numbers. Its timing is in frames at 30 fps and the divider's place is
 * a percentage of the card's width, so every value below is the recipe's own.
 *
 * The divider rests at 8%, pulls back to 6.5%, is flung to 76% in 12 frames,
 * settles back to 70%, holds, then scrubs slowly to 40% and stops there.
 */
const FPS = 30;
const easeSmooth = cubicBezier(0.65, 0, 0.35, 1);
const linear = clamp01;

/** Frames where each stage ends. */
export const SLIDER_FRAMES = {
  pullBack: 10,
  fling: 14,
  overshoot: 26,
  settle: 38,
  hold: 56,
  scrubEnd: 104,
} as const;

const F = SLIDER_FRAMES;

/** Where the divider is at `frame`, as a percentage of the card's width from the left. */
export function dividerAt(frame: number): number {
  if (frame < F.fling)
    return lerp(
      8,
      6.5,
      ramp(frame, F.pullBack, F.fling - F.pullBack, easeSmooth),
    );
  if (frame < F.overshoot)
    return lerp(
      6.5,
      76,
      ramp(frame, F.fling, F.overshoot - F.fling, easeOutSettle),
    );
  if (frame < F.settle)
    return lerp(
      76,
      70,
      ramp(frame, F.overshoot, F.settle - F.overshoot, easeSmooth),
    );
  if (frame < F.hold) return 70;
  return lerp(70, 40, ramp(frame, F.hold, F.scrubEnd - F.hold, easeSmooth));
}

/** Percent of the card's width per frame, a centred difference as the recipe measures it. */
export const dividerSpeed = (frame: number): number =>
  Math.abs(dividerAt(frame + 0.5) - dividerAt(frame - 0.5));

/** The recipe measures speed in pixels of a 1920 wide picture. */
const RECIPE_WIDTH_PX = 1920;
/** The card is about half the recipe's width on a 1080 frame, so its blur is halved too. */
const BLUR_SCALE = 0.5;

export interface SliderPose {
  /** The divider, 0..100 percent of the card's width. */
  at: number;
  /** The knob's sideways stretch from speed, 1 at rest, 1.18 at most. */
  stretch: number;
  /** The knob shrinks a little while it is held for the fling. */
  press: number;
  /** Sideways motion blur on the divider and knob, in design pixels. */
  blurPx: number;
  /** How high the knob's shadow says it is. */
  elevation: number;
  /** 0..1, the card coming in over the first frames. */
  enter: number;
}

/** Everything that moves, at `seconds` since the block came on screen. */
export function sliderPose(seconds: number): SliderPose {
  const f = seconds * FPS;
  const speedPx = (dividerSpeed(f) / 100) * RECIPE_WIDTH_PX;
  return {
    at: dividerAt(f),
    stretch: 1 + Math.min(speedPx / 110, 1) * 0.18,
    press:
      1 -
      0.06 *
        Math.sin(
          Math.PI * ramp(f, F.pullBack, F.overshoot - F.pullBack, linear),
        ),
    blurPx: Math.min(14, speedPx * 0.12) * BLUR_SCALE,
    elevation: 14 + Math.min(speedPx / 8, 18),
    enter: ramp(f, 0, 9),
  };
}
