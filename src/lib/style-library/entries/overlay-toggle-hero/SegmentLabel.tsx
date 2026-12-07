"use client";

import { interStack } from "../../shared/ink";
import { PickedTick } from "./PickedTick";
import {
  ICON_EM,
  ICON_GAP_EM,
  PAD,
  THUMB_H,
  segmentWidth,
} from "./toggle-layout";

/** One segment's word, with the tick beside it while it is the picked one. */
export function SegmentLabel({
  label,
  index,
  count,
  size,
  color,
  tickScale,
  accent,
  tickColor,
}: {
  label: string;
  index: number;
  count: number;
  size: number;
  color: string;
  tickScale: number;
  accent: string;
  tickColor: string;
}) {
  const width = segmentWidth(count);
  return (
    <div
      style={{
        position: "absolute",
        left: PAD + index * width,
        top: PAD,
        width,
        height: THUMB_H,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: interStack,
        fontWeight: 700,
        fontSize: size,
        letterSpacing: "-0.025em",
        whiteSpace: "nowrap",
        color,
      }}
    >
      <PickedTick
        size={Math.round(size * ICON_EM)}
        gap={Math.round(size * ICON_GAP_EM)}
        scale={tickScale}
        accent={accent}
        tickColor={tickColor}
      />
      {label}
    </div>
  );
}
