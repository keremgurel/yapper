"use client";

import { rgba } from "../../shared/rgba";

const hash = (n: number) => {
  const x = Math.sin(n * 91.345 + 47.853) * 43758.5453;
  return x - Math.floor(x);
};

/** Dust fixed in the world, each speck at its own depth, spread around the cards. */
const MOTES = Array.from({ length: 70 }, (_, i) => ({
  x: -2400 + hash(i * 3.1) * 6400,
  y: -2400 + hash(i * 5.7 + 1) * 7600,
  z: -3200 + hash(i * 7.3 + 2) * 3600,
  r: 3 + hash(i * 11.9 + 3) * 7,
  a: 0.25 + hash(i * 13.1 + 4) * 0.55,
}));

/**
 * The only thing in the space besides the cards. It never moves: every bit
 * of drift comes from the camera, which is what makes the depth read.
 */
export function Motes({ color }: { color: string }) {
  return (
    <>
      {MOTES.map((m, k) => (
        <div
          key={k}
          style={{
            position: "absolute",
            left: -m.r,
            top: -m.r,
            width: m.r * 2,
            height: m.r * 2,
            borderRadius: "50%",
            transform: `translate3d(${m.x.toFixed(1)}px,${m.y.toFixed(1)}px,${m.z.toFixed(1)}px)`,
            background: `radial-gradient(circle, ${rgba(color, m.a)} 0%, ${rgba(color, 0)} 70%)`,
          }}
        />
      ))}
    </>
  );
}
