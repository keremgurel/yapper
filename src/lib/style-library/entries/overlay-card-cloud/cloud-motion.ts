import {
  clamp01,
  cubicBezier,
  easeOutSettle,
  lerp,
  ramp,
} from "../../runtime/easing";
import { type CloudCard, COLS, ROWS } from "./cloud-seed";

/**
 * The cloud's motion, with no drawing in it. The camera looks down +z from
 * z = PERSPECTIVE; a card at world (x, y, z) is drawn at the vanishing
 * point plus (x, y) times PERSPECTIVE / (PERSPECTIVE - z). Projecting by
 * hand instead of through CSS preserve-3d means a card behind the camera
 * is simply left out instead of being drawn mirrored and huge.
 */
export const PERSPECTIVE = 1150;
export const VANISH = { x: 540, y: 860 } as const;
/** World units a second toward the camera. */
const DRIFT = 920;
export const CARD_W = 270;
export const CARD_H = 200;
const GAP = 26;
/** The cluster's middle on screen. */
const CLUSTER_Y = 800;
const GATHER_S = 1.15;
const GATHER_STAGGER = 0.035;
const gatherEase = cubicBezier(0.65, 0, 0.2, 1);

/** When the cards start to gather, scaled to the clip but kept between 1.6 and 2.6 s. */
export const gatherAt = (durationS: number): number =>
  Math.min(2.6, Math.max(1.6, durationS * 0.38));

/** When the last hero card is in place. */
export const gatheredAt = (durationS: number): number =>
  gatherAt(durationS) + GATHER_S + GATHER_STAGGER * (COLS * ROWS - 1);

/** Slot `slot`'s middle, in screen pixels relative to the vanishing point. */
export function slotOffset(slot: number): { x: number; y: number } {
  const col = slot % COLS;
  const row = Math.floor(slot / COLS);
  return {
    x: (col - (COLS - 1) / 2) * (CARD_W + GAP),
    y: (row - (ROWS - 1) / 2) * (CARD_H + GAP) + CLUSTER_Y - VANISH.y,
  };
}

export interface CardPose {
  /** Screen middle, in design pixels. */
  x: number;
  y: number;
  scale: number;
  turnX: number;
  turnY: number;
  opacity: number;
  blur: number;
  /** Paint order: nearer cards on top. */
  depth: number;
}

export function cardPose(
  card: CloudCard,
  time: number,
  durationS: number,
): CardPose | null {
  const z0 = card.z + DRIFT * time;
  const g =
    card.slot < 0
      ? 0
      : gatherEase(
          clamp01(
            (time - gatherAt(durationS) - card.slot * GATHER_STAGGER) /
              GATHER_S,
          ),
        );
  const slot = card.slot < 0 ? { x: 0, y: 0 } : slotOffset(card.slot);
  const x = lerp(card.x, slot.x, g);
  const y = lerp(card.y, slot.y, g);
  const z = lerp(z0, 0, g);
  if (z >= PERSPECTIVE - 120) return null;
  const scale = PERSPECTIVE / (PERSPECTIVE - z);
  // Fog far away, a quick fade as a card reaches the lens.
  const fog = clamp01((z + 4300) / 1100);
  const lens = 1 - clamp01((z - (PERSPECTIVE - 620)) / 480);
  // Cards that fly past leave the stage while the others gather.
  const leave =
    card.slot < 0 ? 1 - ramp(time, gatherAt(durationS), 0.7, clamp01) : 1;
  const opacity = fog * lens * leave * ramp(time, 0, 0.5, clamp01);
  if (opacity <= 0.003) return null;
  return {
    x: VANISH.x + x * scale,
    y: VANISH.y + y * scale,
    scale,
    turnX: card.turnX * (1 - g),
    turnY: card.turnY * (1 - g),
    opacity,
    // Soft when very near the lens or very far, sharp in between.
    blur: Math.max(0, (scale - 1.5) * 7) + Math.max(0, (0.32 - scale) * 9),
    depth: z,
  };
}

/** The horizon's top on screen: it sinks as the camera tilts up toward the cluster. */
export function horizonY(time: number, durationS: number): number {
  return lerp(
    1240,
    1580,
    ramp(time, gatherAt(durationS) - 0.1, 1.4, cubicBezier(0.6, 0, 0.3, 1)),
  );
}

/** The horizon's light: up out of the dark over the first 0.8 s. */
export const horizonLight = (time: number): number =>
  ramp(time, 0, 0.8, easeOutSettle);

/** A breath of float once a card has landed in the cluster. */
export const floatY = (slot: number, time: number, landed: number): number =>
  landed * 5 * Math.sin(time * 1.6 + slot * 0.9);
