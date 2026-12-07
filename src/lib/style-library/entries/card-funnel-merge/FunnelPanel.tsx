"use client";

import type { ReactNode } from "react";
import { rgba } from "../../shared/rgba";
import { MERGE, PANEL } from "./funnel-geometry";

/**
 * The dark rounded panel the funnel sits on over the take, with a faint warm
 * light behind the merge point so the eye already knows where things go.
 */
export function FunnelPanel({
  color,
  accent,
  shown,
  children,
}: {
  color: string;
  accent: string;
  shown: number;
  children: ReactNode;
}) {
  const glowY = ((MERGE.y / PANEL.height) * 100).toFixed(1);
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        width: PANEL.width,
        height: PANEL.height,
        borderRadius: 44,
        overflow: "hidden",
        background: [
          `radial-gradient(ellipse 55% 50% at 50% ${glowY}%, ${rgba(accent, 0.16)}, transparent 72%)`,
          rgba(color, 0.9),
        ].join(", "),
        boxShadow:
          "inset 0 0 0 1px rgba(255,255,255,0.08), 0 30px 80px -30px rgba(0,0,0,0.7)",
        opacity: shown,
        transform: `scale(${(0.96 + 0.04 * shown).toFixed(4)})`,
      }}
    >
      {children}
    </div>
  );
}
