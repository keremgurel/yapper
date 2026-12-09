/**
 * Where every card in the cloud starts and what it shows, the same on
 * every render. Twelve hero cards end in the cluster; they start deepest so
 * they are still in front of the camera when the gathering begins. The rest
 * start nearer and are the ones that fly past the camera.
 */
export type MiniKind =
  | "bars"
  | "line"
  | "list"
  | "photo"
  | "stat"
  | "ring"
  | "calendar"
  | "toggles";

export interface CloudCard {
  kind: MiniKind;
  /** World position at time 0. z is toward the camera; the screen is at z = 0. */
  x: number;
  y: number;
  z: number;
  /** A small turn of its own, in degrees, so the cloud is not a stack of flat stickers. */
  turnX: number;
  turnY: number;
  /** Its place in the cluster, or -1 for a card that flies past. */
  slot: number;
  /** Picks the photo, the numbers and the bar heights. */
  variant: number;
}

export const CARD_COUNT = 26;
export const COLS = 3;
export const ROWS = 4;
export const HERO_COUNT = COLS * ROWS;

/** The same number for the same seed, every render. */
export const seeded = (n: number): number => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** The cluster, row by row: neighbours never repeat a kind. */
const SLOT_KINDS: readonly MiniKind[] = [
  "stat",
  "photo",
  "bars",
  "list",
  "ring",
  "line",
  "photo",
  "calendar",
  "toggles",
  "line",
  "stat",
  "photo",
];
const DRIFT_KINDS: readonly MiniKind[] = [
  "bars",
  "photo",
  "list",
  "line",
  "ring",
  "stat",
  "toggles",
  "calendar",
  "photo",
];

export function cloudCards(): CloudCard[] {
  return Array.from({ length: CARD_COUNT }, (_, i) => {
    const hero = i < HERO_COUNT;
    const r = (k: number) => seeded(i * 13 + k);
    // Spread on a loose ring around the line of sight, never dead centre.
    const angle = (i / CARD_COUNT) * Math.PI * 2 * 3.7 + r(1) * 0.8;
    const radius = 260 + 640 * r(2);
    return {
      kind: hero
        ? SLOT_KINDS[i]
        : DRIFT_KINDS[(i - HERO_COUNT) % DRIFT_KINDS.length],
      x: Math.cos(angle) * radius * 1.1,
      y: Math.sin(angle) * radius * 0.9 - 30,
      z: hero ? -3900 + 1900 * r(3) : -2600 + 2900 * r(3),
      turnX: (r(4) - 0.5) * 24,
      turnY: (r(5) - 0.5) * 36,
      slot: hero ? i : -1,
      // 156 is a multiple of 4 and 6, so the photo scene (by 4) and the
      // figure (by 6) follow the index and neighbours never repeat one.
      variant: i + 156 * Math.floor(r(6) * 20),
    };
  });
}
