import { easeOutSettle } from "../../runtime/easing";

/** The same number for the same seed, every render. */
const seeded = (n: number): number => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export interface Particle {
  x: number;
  y: number;
  size: number;
  opacity: number;
  /** Every third one is white, the rest take the accent. */
  white: boolean;
}

const COUNT = 14;

/** Small dots flung out from the button on a fast settle, shrinking and fading as they go. */
export function particles(p: number): Particle[] {
  if (p <= 0 || p >= 1) return [];
  const out = easeOutSettle(p);
  return Array.from({ length: COUNT }, (_, i) => {
    const angle = (i / COUNT) * Math.PI * 2 + (seeded(i) - 0.5) * 0.5;
    const reach = 110 + 90 * seeded(i + 40);
    return {
      x: Math.cos(angle) * reach * out,
      y: Math.sin(angle) * reach * out,
      size: (8 + 8 * seeded(i + 80)) * (1 - p * 0.8),
      opacity: 1 - p ** 1.6,
      white: i % 3 === 0,
    };
  });
}
