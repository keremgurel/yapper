"use client";

import { interStack } from "../../shared/ink";
import { CHIP_FONT, CHIP_H, type ChipBox } from "./chip-layout";
import { chipFace, chipLine, inkOn, softShadow } from "./chip-paint";

/**
 * An option that was not picked. It only ever changes opacity: its transform
 * stays `none` so it never slides when the others clear.
 */
export function PlainChip({
  label,
  box,
  rise,
  opacity,
  color,
}: {
  label: string;
  box: ChipBox;
  rise: number;
  opacity: number;
  color: string;
}) {
  if (opacity <= 0.001) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: box.x,
        top: box.y + (1 - rise) * 30,
        width: box.width,
        height: CHIP_H,
        boxSizing: "border-box",
        borderRadius: CHIP_H / 2,
        background: chipFace(color),
        border: `1px solid ${chipLine(color)}`,
        boxShadow: `inset 0 1px 0 rgba(255,255,255,0.9), ${softShadow(6, 1.6)}`,
        display: "grid",
        placeItems: "center",
        opacity,
        transform: "none",
        fontFamily: interStack,
        fontSize: CHIP_FONT,
        fontWeight: 500,
        letterSpacing: "-0.01em",
        color: inkOn(color),
        whiteSpace: "nowrap",
        overflow: "hidden",
        textOverflow: "ellipsis",
        padding: "0 30px",
      }}
    >
      {label}
    </div>
  );
}
