"use client";

import { PANEL, type PipeGeometry } from "./hub-geometry";
import type { HubFrame } from "./hub-motion";

const easeOutCubic = (t: number) => 1 - (1 - t) ** 3;

/** One small ring at each port of the hub, all at once, as the pipes arrive. Drawn over the card. */
export function PortRipples({
  pipes,
  motion,
}: {
  pipes: PipeGeometry[];
  motion: HubFrame;
}) {
  const k = motion.ripple;
  if (k <= 0 || k >= 1) return null;
  const r = 6 + easeOutCubic(k) * 26;
  return (
    <svg
      width={PANEL.width}
      height={PANEL.height}
      style={{ position: "absolute", inset: 0, overflow: "visible" }}
    >
      {pipes.map((p, i) => {
        const [x, y] = p.samples[p.samples.length - 1];
        return (
          <circle
            key={i}
            cx={x}
            cy={y}
            r={r}
            fill="none"
            stroke="rgba(255,255,255,0.9)"
            strokeWidth={2}
            opacity={(1 - k) * 0.85}
            style={{ filter: "drop-shadow(0 0 6px rgba(255,200,255,0.6))" }}
          />
        );
      })}
    </svg>
  );
}
