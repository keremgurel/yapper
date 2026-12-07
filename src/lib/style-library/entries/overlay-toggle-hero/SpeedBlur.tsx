"use client";

import { useId, type ReactNode } from "react";

/** The recipe's thumb blur: 0.06 px per pixel moved per frame, at most 6 px, sideways only. */
const AMOUNT = 0.06;
const MAX_PX = 6;

export function SpeedBlur({
  vx,
  children,
}: {
  vx: number;
  children: ReactNode;
}) {
  const id = `toggle-blur-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const sd = Math.min(MAX_PX, Math.abs(vx) * AMOUNT);
  if (sd < 0.35) return <>{children}</>;
  return (
    <div style={{ position: "absolute", inset: 0, filter: `url(#${id})` }}>
      <svg width={0} height={0} style={{ position: "absolute" }} aria-hidden>
        <filter
          id={id}
          x="-20%"
          y="-20%"
          width="140%"
          height="140%"
          colorInterpolationFilters="sRGB"
        >
          <feGaussianBlur stdDeviation={`${sd.toFixed(2)} 0`} />
        </filter>
      </svg>
      {children}
    </div>
  );
}
