"use client";

import { rgba } from "../../shared/rgba";
import { markIn, marksOpacity, marksPop } from "./trace-motion";
import type { TraceBox } from "./trace-path";

const CORNERS = [
  [-1, -1],
  [1, -1],
  [1, 1],
  [-1, 1],
] as const;

/**
 * Printer's crop marks at the four corners of the target, so the first frame
 * already says "something gets drawn here". They grow in one after another,
 * jump outward when the loop closes and fade.
 */
export function CropMarks({
  box,
  time,
  ink,
}: {
  box: TraceBox;
  time: number;
  ink: string;
}) {
  const opacity = marksOpacity(time);
  if (opacity <= 0.001) return null;
  const size = Math.min(box.width, box.height);
  const length = Math.min(54, Math.max(24, size * 0.16));
  const offset = Math.min(26, size * 0.08) + 22 * marksPop(time);

  return (
    <g opacity={opacity}>
      {CORNERS.map(([sx, sy], k) => {
        const t = markIn(time, k);
        const ox = box.cx + sx * (box.width / 2 + offset);
        const oy = box.cy + sy * (box.height / 2 + offset);
        const len = length * t;
        return (
          <g
            key={k}
            stroke={rgba("#FFFFFF", 0.9)}
            strokeWidth={3}
            strokeLinecap="round"
            opacity={t}
          >
            <line x1={ox} y1={oy} x2={ox - sx * len} y2={oy} />
            <line x1={ox} y1={oy} x2={ox} y2={oy - sy * len} />
            <circle cx={ox} cy={oy} r={4.5} fill={ink} stroke="none" />
          </g>
        );
      })}
    </g>
  );
}
