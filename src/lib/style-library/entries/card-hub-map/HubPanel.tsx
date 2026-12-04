"use client";

import type { ReactNode } from "react";
import { rgba } from "../../shared/rgba";
import { HUB, PANEL } from "./hub-geometry";
import type { HubFrame } from "./hub-motion";

/**
 * The dark rounded panel the map sits on over the take: the recipe's dark
 * violet field cut down to a card, with its flash kept inside the panel
 * instead of washing the whole frame.
 */
export function HubPanel({
  color,
  motion,
  children,
}: {
  color: string;
  motion: HubFrame;
  children: ReactNode;
}) {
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
          `radial-gradient(ellipse 60% 55% at 50% ${((HUB.cy / PANEL.height) * 100).toFixed(1)}%, rgba(98,58,160,0.34), transparent 70%)`,
          "radial-gradient(ellipse 45% 40% at 10% 90%, rgba(150,56,128,0.16), transparent 70%)",
          rgba(color, 0.9),
        ].join(", "),
        boxShadow:
          "inset 0 0 0 1px rgba(255,255,255,0.08), 0 30px 80px -30px rgba(0,0,0,0.7)",
        opacity: motion.panelIn,
        transform: `scale(${(0.96 + 0.04 * motion.panelIn).toFixed(4)})`,
      }}
    >
      {motion.flash > 0.02 ? (
        <div
          style={{
            position: "absolute",
            left: HUB.cx - 380,
            top: HUB.cy - 300,
            width: 760,
            height: 600,
            background:
              "radial-gradient(closest-side, rgba(255,255,255,0.95), rgba(255,235,255,0.7) 42%, rgba(255,120,230,0.38) 68%, transparent 88%)",
            filter: "blur(26px)",
            opacity: motion.flash,
          }}
        />
      ) : null}
      {children}
    </div>
  );
}
