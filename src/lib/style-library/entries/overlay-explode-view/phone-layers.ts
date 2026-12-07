/**
 * The drawn phone, laid out on its own flat page before the camera tilts it.
 * Four layers sit on the screen, bottom of the stack first. A layer nearer
 * the far end of the page (its top) rises higher, so a lower layer never
 * hides one behind it once they are apart.
 */
export const PAGE = { width: 600, height: 1200, radius: 56 } as const;

export type FaceKind = "list" | "timeline" | "preview" | "header";

export interface PhoneLayer {
  face: FaceKind;
  x: number;
  y: number;
  w: number;
  h: number;
  /** How high it rises above the screen when fully apart. */
  z: number;
  radius: string;
}

export const PHONE_LAYERS: readonly PhoneLayer[] = [
  { face: "list", x: 30, y: 770, w: 540, h: 400, z: 150, radius: "28px" },
  { face: "timeline", x: 30, y: 566, w: 540, h: 176, z: 270, radius: "24px" },
  { face: "preview", x: 30, y: 150, w: 540, h: 388, z: 400, radius: "28px" },
  {
    face: "header",
    x: 0,
    y: 0,
    w: 600,
    h: 124,
    z: 520,
    radius: "56px 56px 0 0",
  },
];

/**
 * Which layers rise for `count` labels: the top `count` of the stack, so the
 * first label is always the top layer. The rest stay flat on the screen.
 */
export const risingLayers = (count: number): number[] => {
  const n = Math.max(1, Math.min(PHONE_LAYERS.length, count));
  return PHONE_LAYERS.map((_, i) => i).slice(PHONE_LAYERS.length - n);
};
