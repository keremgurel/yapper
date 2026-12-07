"use client";

import type { ReactNode } from "react";

/**
 * One part of a card raised `height` px off its face, with a soft copy of
 * its own shape on the face below. The higher it hangs the further, wider
 * and softer the shadow; on landing the two meet and the shadow is gone.
 */
export function HoverPart({
  height,
  shown,
  blurPx,
  children,
}: {
  height: number;
  shown: number;
  blurPx: number;
  children: ReactNode;
}) {
  const airborne = height > 0.5;
  const sharp = blurPx > 0.05 ? `blur(${blurPx.toFixed(2)}px)` : undefined;
  return (
    <div style={{ position: "relative", transformStyle: "preserve-3d" }}>
      {airborne ? (
        <div
          aria-hidden
          style={{
            position: "absolute",
            inset: 0,
            transform: `translate(${(height * 0.12).toFixed(2)}px, ${(height * 0.32).toFixed(2)}px)`,
            filter: `brightness(0) blur(${(2 + height * 0.09).toFixed(2)}px)`,
            opacity: shown * Math.min(1, height / 12) * 0.42,
          }}
        >
          {children}
        </div>
      ) : null}
      <div
        style={{
          transform: airborne
            ? `translateZ(${height.toFixed(2)}px)`
            : undefined,
          opacity: shown,
          filter: airborne
            ? [
                `brightness(${(1 + 0.3 * Math.min(1, height / 60)).toFixed(3)})`,
                sharp,
              ]
                .filter(Boolean)
                .join(" ")
            : sharp,
        }}
      >
        {children}
      </div>
    </div>
  );
}
