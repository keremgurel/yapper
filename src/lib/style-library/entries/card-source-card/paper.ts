/** The paper look of the card: warm white, near-black ink, two greys. */
export const PAPER = {
  face: "#FBFAF6",
  faceLow: "#F3F1EB",
  back: "#E9E6DE",
  ink: "#15161A",
  body: "#44454B",
  muted: "#8B8B91",
  rule: "#E4E1D9",
  bar: "#D6D2C8",
} as const;

export const CARD_W = 900;
export const CARD_PAD = { x: 56, top: 50, bottom: 58 } as const;
export const CARD_RADIUS = 38;

/** The paper's shadow: tight contact plus a long soft fall-off, so it holds over a bright take. */
export const paperShadow = (lift: number) =>
  [
    `0 1px 0 rgba(255,255,255,0.9) inset`,
    `0 0 0 1px rgba(0,0,0,0.05)`,
    `0 ${(6 + 10 * lift).toFixed(1)}px ${(16 + 20 * lift).toFixed(1)}px rgba(0,0,0,0.22)`,
    `0 ${(40 + 50 * lift).toFixed(1)}px ${(90 + 60 * lift).toFixed(1)}px -20px rgba(0,0,0,0.55)`,
  ].join(", ");
