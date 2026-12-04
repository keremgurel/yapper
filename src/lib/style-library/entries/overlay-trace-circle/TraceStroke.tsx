"use client";

import { rgba } from "../../shared/rgba";
import { flashInk } from "./flash-ink";
import { OVERSHOOT, pointAt, type Point } from "./trace-path";

/** The pen head's length, as the recipe's 4% of one lap. */
const PEN = 0.04 / (1 + OVERSHOOT);
/** Three dashes over the line's tip, each shorter and thicker: the recipe's taper. */
const HEAD = [
  { len: PEN, width: 6.4 / 6 },
  { len: PEN * 0.6, width: 8 / 6 },
  { len: PEN * 0.28, width: 9.6 / 6 },
];

/**
 * The line being drawn: the main stroke grows along the loop with the dash
 * trick, a tapered head rides its front and a round nib with its own small
 * shadow marks where the pen is. At the close the line flares thicker and
 * lighter, then settles back.
 */
export function TraceStroke({
  path,
  points,
  lengths,
  progress,
  flash,
  penOpacity,
  ink,
  weight,
}: {
  path: string;
  points: readonly Point[];
  lengths: readonly number[];
  progress: number;
  flash: number;
  penOpacity: number;
  ink: string;
  weight: number;
}) {
  if (progress <= 0) return null;
  const [nx, ny] = pointAt(points, lengths, progress);
  const unit = weight / 6;

  return (
    <g>
      <path
        d={path}
        fill="none"
        stroke={flashInk(ink, flash)}
        strokeWidth={weight * (1 + (flash * 5) / 6)}
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={1}
        strokeDasharray="1 1"
        strokeDashoffset={1 - progress}
      />
      {penOpacity > 0 ? (
        <g opacity={penOpacity}>
          {HEAD.map(({ len, width }, k) => (
            <path
              key={k}
              d={path}
              fill="none"
              stroke={ink}
              strokeWidth={weight * width}
              strokeLinecap="round"
              strokeLinejoin="round"
              pathLength={1}
              strokeDasharray={`${len} ${1 - len}`}
              strokeDashoffset={len - progress}
            />
          ))}
          <circle
            cx={nx + 1.5 * unit}
            cy={ny + 4 * unit}
            r={10 * unit}
            fill={rgba("#000000", 0.22)}
          />
          <circle cx={nx} cy={ny} r={7.5 * unit} fill={ink} />
          <circle
            cx={nx - 2.2 * unit}
            cy={ny - 2.4 * unit}
            r={2 * unit}
            fill="rgba(255,255,255,0.4)"
          />
        </g>
      ) : null}
    </g>
  );
}
