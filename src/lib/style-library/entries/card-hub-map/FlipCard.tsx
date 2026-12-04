"use client";

import { HUB } from "./hub-geometry";
import type { HubFrame } from "./hub-motion";
import { HubPage, OldPage } from "./CardFaces";

/**
 * The two-sided card that turns 180 degrees, old page on the front and the
 * hub on the back, with a white flash over it as it passes edge-on.
 */
export function FlipCard({
  motion,
  oldTitle,
  hubTitle,
  count,
  card,
  tint,
}: {
  motion: HubFrame;
  oldTitle: string;
  hubTitle: string;
  count: number;
  card: string;
  tint: string;
}) {
  const glow = motion.flash * 1.1 + motion.breathe * 0.16;
  return (
    <div
      style={{
        position: "absolute",
        left: HUB.cx - HUB.width / 2,
        top: HUB.cy - HUB.height / 2,
        width: HUB.width,
        height: HUB.height,
        perspective: 1500,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          transformStyle: "preserve-3d",
          transform: `scale(${motion.cardScale.toFixed(4)}) rotateY(${motion.flipDeg.toFixed(3)}deg)`,
        }}
      >
        <OldPage title={oldTitle} card={card} glow={glow} />
        <HubPage
          title={hubTitle}
          count={count}
          connected={motion.nodeOn > 0 ? Math.min(1, motion.nodeOn / 0.82) : 0}
          card={card}
          tint={tint}
          glow={glow}
        />
        <div
          style={{
            position: "absolute",
            inset: -6,
            borderRadius: 30,
            background: "#FFFFFF",
            opacity: Math.min(0.96, motion.flash * 1.05),
            filter: "blur(5px)",
            transform:
              motion.flipDeg > 90
                ? "rotateY(180deg) translateZ(1px)"
                : "translateZ(1px)",
            backfaceVisibility: "hidden",
          }}
        />
      </div>
    </div>
  );
}
