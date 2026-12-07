"use client";

import { useId, type ReactNode } from "react";

/** Blur per pixel of movement per frame, and the most it ever blurs. */
const AMOUNT = 0.09;
const MAX_PX = 8;

/** Blurs its children along the way they are moving on screen, and not at all when still. */
export function SpeedBlur({
  vx,
  vy,
  children,
}: {
  vx: number;
  vy: number;
  children: ReactNode;
}) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const speed = Math.hypot(vx, vy);
  const sd = Math.min(MAX_PX, speed * AMOUNT);
  if (sd < 0.35) return <>{children}</>;
  const sx = (sd * Math.abs(vx)) / speed;
  const sy = (sd * Math.abs(vy)) / speed;
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        filter: `url(#tour-blur-${id})`,
      }}
    >
      <svg width={0} height={0} style={{ position: "absolute" }} aria-hidden>
        <filter
          id={`tour-blur-${id}`}
          x="-10%"
          y="-10%"
          width="120%"
          height="120%"
          colorInterpolationFilters="sRGB"
        >
          <feGaussianBlur stdDeviation={`${sx.toFixed(2)} ${sy.toFixed(2)}`} />
        </filter>
      </svg>
      {children}
    </div>
  );
}
