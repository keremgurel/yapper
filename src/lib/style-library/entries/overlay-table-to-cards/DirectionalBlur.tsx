"use client";

import { useId, type ReactNode } from "react";

/** The recipe's flight blur: 0.32 px per pixel moved per frame, at most 14 px, along the flight. */
const AMOUNT = 0.32;
const MAX_PX = 14;

const fill = { position: "absolute", inset: 0 } as const;

/**
 * Blurs its children along the direction they move: the layer turns to the
 * direction, blurs sideways, and its content turns back.
 */
export function DirectionalBlur({
  vx,
  vy,
  children,
}: {
  vx: number;
  vy: number;
  children: ReactNode;
}) {
  const id = `checklist-blur-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const sd = Math.min(MAX_PX, Math.hypot(vx, vy) * AMOUNT);
  if (sd < 0.35) return <div style={fill}>{children}</div>;
  const deg = (Math.atan2(vy, vx) * 180) / Math.PI;
  return (
    <div style={fill}>
      <svg width={0} height={0} style={{ position: "absolute" }} aria-hidden>
        <filter
          id={id}
          x="-50%"
          y="-50%"
          width="200%"
          height="200%"
          colorInterpolationFilters="sRGB"
        >
          <feGaussianBlur stdDeviation={`${sd.toFixed(2)} 0`} />
        </filter>
      </svg>
      <div
        style={{
          ...fill,
          transform: `rotate(${deg}deg)`,
          filter: `url(#${id})`,
        }}
      >
        <div style={{ ...fill, transform: `rotate(${-deg}deg)` }}>
          {children}
        </div>
      </div>
    </div>
  );
}
