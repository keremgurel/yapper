import {
  clamp01,
  easeOutSettle,
  easeOvershoot,
  lerp,
  ramp,
  stagger,
} from "../../runtime/easing";
import { springAt } from "../../runtime/spring";

/**
 * The card-stack recipe of video-shotcraft (Apache-2.0) as plain numbers.
 * Its timing is in frames at 30 fps, so the block's clock is read in those
 * frames and every value below is the recipe's own.
 *
 * Two motions add up: each card's own spring up into the stack, and one
 * shared fan that opens the stack once every card has landed.
 */
const FPS = 30;
/** Cards start this far below their place, outside the frame. */
const DROP_PX = 820;
const DEAL = { damping: 13, stiffness: 150 };
const FAN = { damping: 20, stiffness: 95 };
/** The fan's rotation per card, and its sideways step (the recipe's 138 px, widened so a title still shows under the next card). */
const FAN_DEG = 6.5;
const FAN_STEP_PX = 165;
/** How far the outermost card may travel sideways, so seven still fit a 1080 frame. */
const FAN_REACH_PX = 270;
/** The recipe spreads 9 cards over 40 frames; fewer cards get a shorter deal. */
const DEAL_FRAMES_PER_CARD = 5;
const LIFT_PX = 72;

const seeded = (n: number): number => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export interface StackTimeline {
  /** The frame each card leaves the bottom of the frame. */
  starts: number[];
  fanAt: number;
  liftAt: number;
  titleAt: number;
}

/** When everything happens, for `count` cards. The fan waits for the last card to land. */
export function stackTimeline(count: number): StackTimeline {
  const span = DEAL_FRAMES_PER_CARD * Math.max(0, count - 1);
  const starts = Array.from(
    { length: count },
    (_, i) => 2 + stagger(i, count, span, easeOutSettle),
  );
  const fanAt = (starts[count - 1] ?? 0) + 26;
  return { starts, fanAt, liftAt: fanAt + 34, titleAt: fanAt + 38 };
}

export interface CardPose {
  visible: boolean;
  x: number;
  y: number;
  rotateDeg: number;
  scale: number;
  /** Vertical motion blur in pixels while flying. */
  blurPx: number;
  /** How high the card's shadow says it is, in pixels. */
  elevation: number;
  /** 0..1, the picked card's outline. */
  ring: number;
  /** 0..1, the sweep of light across the picked card. */
  sheen: number;
}

const dealt = (frame: number, start: number) =>
  frame < start ? 0 : springAt((frame - start) / FPS, DEAL);

/** Where card `index` of `count` is at `seconds`. `picked` is the card that lifts out, or -1. */
export function cardPose(
  seconds: number,
  index: number,
  count: number,
  picked: number,
  timeline: StackTimeline = stackTimeline(count),
): CardPose {
  const f = seconds * FPS;
  const start = timeline.starts[index];
  const p = dealt(f, start);
  const y = (1 - p) * DROP_PX;
  const speed =
    (1 - dealt(f + 0.5, start) - (1 - dealt(f - 0.5, start))) * DROP_PX;

  // Each landing presses the whole stack down 5 px over 9 frames.
  const dip = timeline.starts.reduce(
    (sum, s) => sum + Math.sin(clamp01((f - s - 6) / 9) * Math.PI) * 5,
    0,
  );
  // The stack tightens 2% just before it fans, like a hand getting ready.
  const squeeze =
    1 - 0.02 * Math.sin(clamp01((f - (timeline.fanAt - 6)) / 10) * Math.PI);
  const fan =
    f < timeline.fanAt ? 0 : springAt((f - timeline.fanAt) / FPS, FAN);

  const fromMiddle = index - (count - 1) / 2;
  const maxFromMiddle = Math.max(1, (count - 1) / 2);
  const step = Math.min(FAN_STEP_PX, FAN_REACH_PX / maxFromMiddle);
  // A loosely squared stack: a few degrees and pixels off, the same every time.
  const jitterDeg = (seeded(index * 3 + 1) - 0.5) * 6.4;
  const jitterX = (seeded(index * 5 + 2) - 0.5) * 22;
  // Cards tilt alternately while flying and straighten as they land.
  const tilt = (index % 2 ? 1 : -1) * 9 * (y / DROP_PX);

  const isPicked = index === picked;
  const lift = isPicked ? ramp(f, timeline.liftAt, 18, easeOvershoot) : 0;

  return {
    visible: f >= start,
    x: lerp(jitterX, fromMiddle * step, fan),
    y: y + dip - LIFT_PX * lift,
    rotateDeg: lerp(jitterDeg + tilt, fromMiddle * FAN_DEG, fan),
    scale: squeeze,
    blurPx: Math.min(10, Math.abs(speed) * 0.18),
    elevation: 6 + (y / DROP_PX) * 50 + 26 * lift,
    ring: isPicked ? ramp(f, timeline.liftAt + 2, 12) : 0,
    sheen: isPicked ? ramp(f, timeline.liftAt + 6, 22) : 0,
  };
}
