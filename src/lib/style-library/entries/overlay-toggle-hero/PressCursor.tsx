"use client";

/** The recipe's 130 x 150 outlined arrow, scaled with the control. */
const W = 113;
const H = 130;
/** Where the tip sits inside the drawing, in pixels. */
export const TIP = { x: (4 / 26) * W, y: (2 / 30) * H };

/**
 * An oversized white arrow with a dark outline and two shadows, one close and
 * one far. Pressing shrinks it to 86% around its tip and pulls the shadows in.
 */
export function PressCursor({
  x,
  y,
  press,
  opacity,
}: {
  x: number;
  y: number;
  press: number;
  opacity: number;
}) {
  return (
    <svg
      width={W}
      height={H}
      viewBox="0 0 26 30"
      aria-hidden
      style={{
        position: "absolute",
        left: x - TIP.x,
        top: y - TIP.y,
        opacity,
        transform: `scale(${(1 - press * 0.14).toFixed(3)})`,
        transformOrigin: "15% 10%",
        filter: `drop-shadow(0 ${2 - press}px ${3 - press}px rgba(16,18,24,0.3)) drop-shadow(0 ${12 - press * 6}px ${18 - press * 6}px rgba(16,18,24,0.28))`,
      }}
    >
      <path
        d="M4 2 L4 24 L9.5 18.5 L13 27 L16.8 25.4 L13.3 17 L21 17 Z"
        fill="#FFFFFF"
        stroke="#0E1116"
        strokeWidth={1.6}
        strokeLinejoin="round"
      />
    </svg>
  );
}
