"use client";

import { lerp } from "../../runtime/easing";
import { pointerPose } from "./chip-motion";

/**
 * The pointer that comes in from the right and presses the picked chip, so
 * the press reads as a choice being made. It arcs 60 px above the straight
 * line on the way, as in the recipe.
 */
export function PressPointer({
  frame,
  from,
  to,
}: {
  frame: number;
  from: { x: number; y: number };
  to: { x: number; y: number };
}) {
  const { travel, press, show } = pointerPose(frame);
  if (show <= 0.001) return null;
  const x = lerp(from.x, to.x, travel);
  const y = lerp(from.y, to.y, travel) - Math.sin(Math.PI * travel) * 60;
  return (
    <svg
      width={46}
      height={50}
      viewBox="0 0 20 22"
      aria-hidden
      style={{
        position: "absolute",
        left: x,
        top: y,
        opacity: show,
        transform: `scale(${press.toFixed(3)})`,
        transformOrigin: "4px 2px",
        filter: "drop-shadow(0 3px 5px rgba(12,26,58,0.35))",
      }}
    >
      <path
        d="M2 1 L2 17 L6.5 13.2 L9.4 20 L12.4 18.7 L9.5 12 L15 11.6 Z"
        fill="#0D1324"
        stroke="#FFFFFF"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}
