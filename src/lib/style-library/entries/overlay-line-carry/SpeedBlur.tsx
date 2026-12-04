"use client";

import { useId, type ReactNode } from "react";

/**
 * Sideways motion blur at the camera's speed, as the recipe's SpeedBlur:
 * 0.28 px of blur per pixel a frame, at most 16 px, off when nearly still.
 */
export function SpeedBlur({
  speed,
  children,
}: {
  speed: number;
  children: ReactNode;
}) {
  const id = `carry-blur-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const sd = Math.min(16, Math.abs(speed) * 0.28);
  const fill = { position: "absolute", inset: 0 } as const;
  if (sd < 0.35) return <div style={fill}>{children}</div>;
  return (
    <div style={{ ...fill, filter: `url(#${id})` }}>
      <svg width={0} height={0} style={{ position: "absolute" }} aria-hidden>
        <filter id={id} x="-5%" y="0" width="110%" height="100%">
          <feGaussianBlur stdDeviation={`${sd.toFixed(2)} 0`} />
        </filter>
      </svg>
      {children}
    </div>
  );
}
