"use client";

import { ramp } from "../../runtime/easing";
import { rgba } from "../../shared/rgba";
import {
  BAR,
  CARD,
  FRAME,
  TOTAL,
  VIEW_W,
  carryPath,
  penAt,
} from "./carry-motion";

const STROKE = 8;
/** Drafting ticks under the line between the card and the frame, every 60 px. */
const TICK_STEP = 60;
const TICKS = Array.from(
  { length: Math.floor((FRAME.x0 - CARD.x - CARD.width - 80) / TICK_STEP) },
  (_, i) => CARD.x + CARD.width + 60 + i * TICK_STEP,
);

/**
 * The one line, drawn on the camera's world and never blurred: square ends,
 * hard corners. Ticks grow under it once it has passed, as a sense of speed
 * when the line is all there is on screen. The pen head is the only dot of
 * accent and leaves once the frame is closed.
 */
export function CarryLine({
  drawn,
  lineY,
  lineColor,
  penColor,
  penOpacity,
}: {
  drawn: number;
  lineY: number;
  lineColor: string;
  penColor: string;
  penOpacity: number;
}) {
  const [px, py] = penAt(drawn);
  return (
    <svg
      width={VIEW_W * 2}
      height={1920}
      style={{
        position: "absolute",
        inset: 0,
        overflow: "visible",
        filter: "drop-shadow(0 2px 6px rgba(0,0,0,0.35))",
      }}
    >
      {TICKS.map((x, i) => {
        const on = ramp(BAR.x0 + drawn, x, 40);
        if (on <= 0) return null;
        const major = i % 4 === 0;
        return (
          <line
            key={x}
            x1={x}
            x2={x}
            y1={lineY + 10}
            y2={lineY + (major ? 30 : 18)}
            stroke={rgba(lineColor, major ? 0.7 : 0.42)}
            strokeWidth={2}
            opacity={on}
          />
        );
      })}
      <path
        d={carryPath(lineY)}
        fill="none"
        stroke={lineColor}
        strokeWidth={STROKE}
        strokeLinecap="square"
        strokeLinejoin="miter"
        strokeDasharray={`${drawn.toFixed(2)} ${TOTAL + 20}`}
      />
      {penOpacity > 0.001 ? (
        <g opacity={penOpacity}>
          <circle cx={px} cy={lineY + py} r={30} fill={rgba(penColor, 0.22)} />
          <circle cx={px} cy={lineY + py} r={14} fill={penColor} />
        </g>
      ) : null}
    </svg>
  );
}
