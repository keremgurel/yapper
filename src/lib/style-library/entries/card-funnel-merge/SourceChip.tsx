"use client";

import { lerp } from "../../runtime/easing";
import { interStack } from "../../shared/ink";
import type { Pt } from "./funnel-geometry";
import type { ChipPose } from "./funnel-motion";
import type { Ink } from "./palette";

export const CHIP_H = 84;

/**
 * One source as a pill centred on its curve. It keeps its full size while it
 * rests, then narrows to a dot and shrinks as it slides into the merge point.
 */
export function SourceChip({
  label,
  at,
  pose,
  width,
  fontSize,
  surface,
  ink,
}: {
  label: string;
  at: Pt;
  pose: ChipPose;
  width: number;
  fontSize: number;
  surface: string;
  ink: Ink;
}) {
  const scale = Math.max(0.001, pose.size * pose.pop);
  const w = lerp(width, CHIP_H, pose.narrow);
  return (
    <div
      style={{
        position: "absolute",
        left: at.x - w / 2,
        top: at.y - CHIP_H / 2,
        width: w,
        height: CHIP_H,
        borderRadius: CHIP_H / 2,
        background: surface,
        border: `1px solid ${ink.line}`,
        boxSizing: "border-box",
        boxShadow:
          "0 10px 26px -10px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.7)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "0 20px",
        fontFamily: interStack,
        fontWeight: 700,
        fontSize,
        letterSpacing: "-0.02em",
        color: ink.text,
        transform: `scale(${scale.toFixed(4)})`,
        opacity: pose.opacity,
      }}
    >
      <span
        style={{
          minWidth: 0,
          whiteSpace: "nowrap",
          overflow: "hidden",
          textOverflow: "ellipsis",
          opacity: 1 - Math.min(1, pose.narrow * 1.6),
        }}
      >
        {label}
      </span>
    </div>
  );
}
