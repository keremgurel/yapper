"use client";

import { ramp } from "../../runtime/easing";
import { springAt } from "../../runtime/spring";
import { rgba } from "../../shared/rgba";
import { FPS } from "./checklist-timeline";

const SIZE = 34;
/** The recipe's tick pop. */
const POP = { damping: 11, stiffness: 300 };

/**
 * A rounded box that fills with the accent and pops when its tick lands, the
 * tick line drawing itself over 7 frames.
 */
export function TickBox({
  frame,
  at,
  accent,
  ink,
}: {
  frame: number;
  at: number;
  accent: string;
  ink: string;
}) {
  const checked = frame >= at;
  const pop = checked ? springAt((frame - at) / FPS, POP) : 0;
  const draw = ramp(frame, at + 1, 7);
  return (
    <div
      style={{
        width: SIZE,
        height: SIZE,
        flex: "none",
        borderRadius: 10,
        boxSizing: "border-box",
        border: checked ? "none" : `2px solid ${rgba(ink, 0.3)}`,
        background: checked ? accent : "transparent",
        boxShadow: checked
          ? `inset 0 1px 0 rgba(255,255,255,0.3), 0 3px 10px -3px ${rgba(accent, 0.8)}`
          : undefined,
        transform: checked
          ? `scale(${(0.75 + 0.25 * pop).toFixed(3)})`
          : undefined,
        display: "grid",
        placeItems: "center",
      }}
    >
      {checked ? (
        <svg width={22} height={22} viewBox="0 0 18 18" aria-hidden>
          <path
            d="M3.5 9.5 L7.3 13 L14.5 5"
            stroke="#FFFFFF"
            strokeWidth={2.6}
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - draw}
          />
        </svg>
      ) : null}
    </div>
  );
}
