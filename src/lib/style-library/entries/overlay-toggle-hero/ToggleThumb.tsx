"use client";

import { rgba } from "../../shared/rgba";
import { SpeedBlur } from "./SpeedBlur";
import { PAD, THUMB_H, segmentWidth } from "./toggle-layout";
import type { ThumbEdges } from "./toggle-motion";

/**
 * The white thumb, a raised piece in a recessed track: a bright top edge, a
 * tight contact shadow and a soft wide one. Its edges come from the motion
 * module, so it stretches while it slides.
 */
export function ToggleThumb({
  edges,
  count,
  velocity,
  color,
}: {
  edges: ThumbEdges;
  count: number;
  velocity: number;
  color: string;
}) {
  const width = segmentWidth(count);
  return (
    <SpeedBlur vx={velocity * width}>
      <div
        style={{
          position: "absolute",
          left: PAD + edges.left * width,
          top: PAD,
          width: (edges.right - edges.left) * width,
          height: THUMB_H,
          borderRadius: THUMB_H / 2,
          background: color,
          boxShadow: [
            `inset 0 1.5px 0 ${rgba("#FFFFFF", 0.9)}`,
            `0 0 0 1px ${rgba("#14161C", 0.08)}`,
            `0 2px 4px ${rgba("#101218", 0.16)}`,
            `0 12px 28px -8px ${rgba("#101218", 0.35)}`,
          ].join(", "),
        }}
      />
    </SpeedBlur>
  );
}
