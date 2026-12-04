import {
  clamp01,
  cubicBezier,
  easeOutSettle,
  lerp,
  ramp,
} from "../../runtime/easing";

/**
 * The integration-hub-map recipe of video-shotcraft (Apache-2.0) as plain
 * numbers. Its timing is in frames at 30 fps, so the clock is read in frames
 * and every value below is the recipe's own unless a comment says otherwise.
 */
const FPS = 30;
export const FLIP = { start: 14, frames: 35 };
export const ICONS_AT = 52;
export const PIPES_AT = 62;
export const GROW_FRAMES = 9;
export const ALL_ON = PIPES_AT + GROW_FRAMES;
export const FLOW_SPEED_PX = 4.6;
export const FLOW_PERIOD_PX = 74;
/** The recipe pulls the camera back from 2.05x; over a face only the card scales, from 1.3x. */
const CARD_FROM_SCALE = 1.3;

const camera = cubicBezier(0.55, 0, 0.18, 1);
const pop = cubicBezier(0.34, 1.5, 0.64, 1);
const easeOutCubic = (t: number) => 1 - (1 - clamp01(t)) ** 3;
const easeOutQuad = (t: number) => 1 - (1 - clamp01(t)) ** 2;

/** Straight lines between keyframes, held at both ends. */
function keyframes(f: number, at: number[], values: number[]): number {
  if (f <= at[0]) return values[0];
  for (let i = 1; i < at.length; i += 1) {
    if (f <= at[i]) {
      return lerp(
        values[i - 1],
        values[i],
        (f - at[i - 1]) / (at[i] - at[i - 1]),
      );
    }
  }
  return values[values.length - 1];
}

export interface HubFrame {
  /** 0..1, the panel coming in under the old page. */
  panelIn: number;
  cardScale: number;
  /** 0..180 degrees around the vertical axis. */
  flipDeg: number;
  /** 0..1, the flash as the card passes edge-on. */
  flash: number;
  /** 0..1, how visible the pipes layer is. */
  mapIn: number;
  /** 0..1 linear, the apps popping in; `iconPop` overshoots. */
  iconAppear: number;
  iconPop: number;
  /** 0..1, how far every pipe has grown. */
  grow: number;
  /** 0..1, the pulses fading in once the pipes are whole. */
  flowIn: number;
  /** Distance the pulses have travelled, before each pipe's own phase. */
  flowPx: number;
  /** 0..1, the glow an app takes once its pipe arrives. */
  nodeOn: number;
  /** 0..1 while the rings at the hub's ports spread, else 0 or 1. */
  ripple: number;
  /** 0..1, the slow breathing once everything is connected. 0 before. */
  breathe: number;
  connected: boolean;
}

export function hubFrame(seconds: number): HubFrame {
  const f = seconds * FPS;
  const connected = f > ALL_ON;
  const breathe = connected ? 0.5 + 0.5 * Math.sin((f - ALL_ON) * 0.16) : 0;
  const iconAppear = clamp01((f - ICONS_AT) / 13);
  return {
    // Not in the recipe: an overlay has to arrive before its first page shows.
    panelIn: ramp(f, 0, 12, easeOutSettle),
    cardScale: lerp(CARD_FROM_SCALE, 1, camera(clamp01(f / 96))),
    flipDeg: 180 * easeOutCubic((f - FLIP.start) / FLIP.frames),
    flash: keyframes(f, [19, 21, 23, 27], [0, 1, 0.25, 0]),
    mapIn: clamp01((f - 34) / 26),
    iconAppear,
    iconPop: iconAppear <= 0 ? 0 : pop(iconAppear),
    grow: easeOutQuad((f - PIPES_AT) / GROW_FRAMES),
    flowIn: clamp01((f - ALL_ON) / 8),
    flowPx: (f - PIPES_AT) * FLOW_SPEED_PX,
    nodeOn:
      easeOutCubic((f - (ALL_ON - 2)) / 10) *
      (connected ? 0.82 + 0.18 * breathe : 1),
    ripple: clamp01((f - (ALL_ON - 1)) / 14),
    breathe,
    connected,
  };
}

/** Each pipe's own brightness wobble once connected, out of phase so they never blink together. */
export const pipePulse = (seconds: number, index: number): number => {
  const f = seconds * FPS;
  return f > ALL_ON ? 0.84 + 0.16 * Math.sin((f - ALL_ON) * 0.16 + index) : 1;
};
