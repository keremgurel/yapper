"use client";

import { rgba } from "../../shared/rgba";

/** The recipe's 260 px ring, scaled with the control. */
const RING = 226;

/**
 * A thin accent ring that spreads from the pointer's tip and fades, so the
 * press reads as a press and not as the pointer passing by. It stays where
 * the click was and sits above the thumb.
 */
export function ClickRing({
  x,
  y,
  t,
  accent,
}: {
  x: number;
  y: number;
  t: number;
  accent: string;
}) {
  const size = RING * t;
  return (
    <div
      style={{
        position: "absolute",
        left: x - size / 2,
        top: y - size / 2,
        width: size,
        height: size,
        borderRadius: "50%",
        boxSizing: "border-box",
        border: `3px solid ${accent}`,
        background: `radial-gradient(circle, ${rgba(accent, 0)} 50%, ${rgba(accent, 0.14)} 100%)`,
        opacity: (1 - t) * 0.9,
      }}
    />
  );
}
