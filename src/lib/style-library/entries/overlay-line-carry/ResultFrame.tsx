"use client";

import { ramp } from "../../runtime/easing";
import { EASE, FRAME, FRAMES } from "./carry-motion";
import { ResultMedia } from "./ResultMedia";

/**
 * Scene B's content: the picture or clip inside the frame the line drew.
 * Nothing shows until the frame is closed, then it fades up and settles
 * from a slight zoom while its shadow grows.
 */
export function ResultFrame({
  frame,
  lineY,
  media,
}: {
  frame: number;
  lineY: number;
  media: string | null;
}) {
  if (!media || frame < FRAMES.closed) return null;
  const fill = ramp(frame, FRAMES.fillStart, FRAMES.fillFrames, EASE.out);
  const settle = ramp(frame, FRAMES.closed, 24, EASE.snappy);
  const shadow = 26 * fill;

  return (
    <div
      style={{
        position: "absolute",
        left: FRAME.x0,
        top: lineY - FRAME.height,
        width: FRAME.width,
        height: FRAME.height,
        overflow: "hidden",
        opacity: fill,
        boxShadow: `0 ${(shadow * 0.55).toFixed(1)}px ${(shadow * 1.3).toFixed(1)}px rgba(0,0,0,${(0.35 * fill).toFixed(3)})`,
      }}
    >
      <ResultMedia
        src={media}
        style={{ transform: `scale(${(1.08 - 0.08 * settle).toFixed(4)})` }}
      />
    </div>
  );
}
