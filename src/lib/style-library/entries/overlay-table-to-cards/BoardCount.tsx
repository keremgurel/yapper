"use client";

import { ramp } from "../../runtime/easing";
import { interStack } from "../../shared/ink";
import { rgba } from "../../shared/rgba";
import { easeSnappy } from "./eases";

/**
 * The count beside the board title: it rises out of a slot once the first
 * card is pinned and its number follows each card that lands.
 */
export function BoardCount({
  frame,
  at,
  pinned,
  label,
  ink,
  accent,
}: {
  frame: number;
  at: number;
  pinned: number;
  label: string;
  ink: string;
  accent: string;
}) {
  const rise = ramp(frame, at, 14, easeSnappy);
  return (
    <div style={{ height: 44, overflow: "hidden", fontFamily: interStack }}>
      <div
        style={{
          transform: `translateY(${((1 - rise) * 110).toFixed(1)}%)`,
          fontSize: 30,
          fontWeight: 500,
          lineHeight: "44px",
          color: rgba(ink, 0.7),
          whiteSpace: "nowrap",
        }}
      >
        <span
          style={{
            color: accent,
            fontWeight: 800,
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {Math.max(1, pinned)}
        </span>{" "}
        {label}
      </div>
    </div>
  );
}
