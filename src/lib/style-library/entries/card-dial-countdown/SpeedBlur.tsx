"use client";

import { useId, type ReactNode } from "react";

/** The box the blur is drawn in, centred on the number, so it only touches pixels near it. */
const BOX = 360;
/** Blur per pixel of speed per frame, and its cap: the recipe's 0.16 and 14. */
const AMOUNT = 0.16;
const MAX_PX = 14;

/**
 * A blur along the direction of travel, only while something moves fast.
 * The content is drawn around the centre of a box at (x, y).
 */
export function SpeedBlur({
  x,
  y,
  vx,
  vy,
  children,
}: {
  x: number;
  y: number;
  vx: number;
  vy: number;
  children: ReactNode;
}) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const blur = Math.min(MAX_PX, Math.hypot(vx, vy) * AMOUNT);
  const box = {
    position: "absolute",
    left: x - BOX / 2,
    top: y - BOX / 2,
    width: BOX,
    height: BOX,
  } as const;
  if (blur < 0.35) return <div style={box}>{children}</div>;
  const deg = (Math.atan2(vy, vx) * 180) / Math.PI;
  return (
    <div style={box}>
      <svg width={0} height={0} style={{ position: "absolute" }} aria-hidden>
        <filter
          id={`speed-${id}`}
          x="-50%"
          y="-50%"
          width="200%"
          height="200%"
          colorInterpolationFilters="sRGB"
        >
          <feGaussianBlur stdDeviation={`${blur.toFixed(2)} 0`} />
        </filter>
      </svg>
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `rotate(${deg.toFixed(2)}deg)`,
          filter: `url(#speed-${id})`,
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            transform: `rotate(${(-deg).toFixed(2)}deg)`,
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
}

export const SPEED_BOX = BOX;
