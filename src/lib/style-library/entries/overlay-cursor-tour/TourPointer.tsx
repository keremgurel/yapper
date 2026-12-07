"use client";

import { rgba } from "../../shared/rgba";
import { easeOutSettle } from "../../runtime/easing";
import type { ClickState } from "./tour-pointer";

/** The arrow is a constant size on screen, whatever the camera does. */
const SIZE = 56;
const RIPPLE = 104;

/**
 * The pointer on the design frame with its tip at `x, y`, and the ring that
 * spreads from each click.
 */
export function TourPointer({
  x,
  y,
  click,
  color,
  accent,
  opacity,
}: {
  x: number;
  y: number;
  click: ClickState;
  color: string;
  accent: string;
  opacity: number;
}) {
  const r = click.ripple;
  return (
    <>
      {r >= 0 ? (
        <div
          style={{
            position: "absolute",
            left: x - RIPPLE / 2,
            top: y - RIPPLE / 2,
            width: RIPPLE,
            height: RIPPLE,
            borderRadius: RIPPLE / 2,
            boxSizing: "border-box",
            border: `4px solid ${rgba(accent, (1 - r) * 0.9)}`,
            background: rgba(accent, (1 - r) * 0.14),
            transform: `scale(${(0.3 + easeOutSettle(r) * 1.2).toFixed(4)})`,
          }}
        />
      ) : null}
      <svg
        viewBox="0 0 28 28"
        width={SIZE}
        height={SIZE}
        style={{
          position: "absolute",
          left: x - SIZE * (3 / 28),
          top: y - SIZE * (2 / 28),
          overflow: "visible",
          opacity,
          filter:
            "drop-shadow(0 2px 2px rgba(0,0,0,0.35)) drop-shadow(0 10px 14px rgba(0,0,0,0.28))",
          transform: `scale(${(1 - 0.16 * click.press).toFixed(4)})`,
          transformOrigin: `${SIZE * (3 / 28)}px ${SIZE * (2 / 28)}px`,
        }}
      >
        <path
          d="M3 2 L3 22.5 L8.6 17.6 L12.4 25.4 L16.6 23.6 L12.9 16 L20.4 15.6 Z"
          fill={color}
          stroke="#FFFFFF"
          strokeWidth={1.8}
          strokeLinejoin="round"
        />
      </svg>
    </>
  );
}
