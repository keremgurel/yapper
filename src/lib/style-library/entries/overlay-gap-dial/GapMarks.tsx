"use client";

import { ramp } from "../../runtime/easing";
import { interStack } from "../../shared/ink";
import { rgba } from "../../shared/rgba";
import { MARKS } from "./dial-layout";
import { snappy } from "./dial-motion";
import { inkOn } from "./dial-paint";

/**
 * Spacing marks for one gap: two dashed lines down from the block edges, a
 * measuring line with end ticks between them and a badge in the middle with
 * the dial's value. All of it is recomputed from the gap every frame.
 */
export function GapMarks({
  frame,
  index,
  x,
  gap,
  shown,
  pulse,
  accent,
}: {
  frame: number;
  index: number;
  /** Right edge of the block before the gap. */
  x: number;
  gap: number;
  shown: string;
  pulse: number;
  accent: string;
}) {
  const badge = ramp(frame, 14 + index * 2, 12, snappy);
  const span = Math.max(0, gap);
  const y = MARKS.lineY;
  const solid = { position: "absolute", background: accent } as const;
  return (
    <>
      {[x, x + span].map((lx, k) => (
        <div
          key={k}
          style={{
            position: "absolute",
            left: lx - 1,
            top: MARKS.extTop,
            width: 2,
            height: MARKS.extLength,
            backgroundImage: `linear-gradient(${accent} 55%, transparent 55%)`,
            backgroundSize: "2px 7px",
            opacity: 0.75,
          }}
        />
      ))}
      <div
        style={{
          ...solid,
          left: x,
          top: y - 1,
          width: span,
          height: 2,
          boxShadow: `0 0 10px ${rgba(accent, 0.45)}`,
        }}
      />
      <div
        style={{ ...solid, left: x - 1, top: y - 7, width: 2, height: 14 }}
      />
      <div
        style={{
          ...solid,
          left: x + span - 1,
          top: y - 7,
          width: 2,
          height: 14,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: x + span / 2,
          top: y + MARKS.badgeGap,
          transform: `translateX(-50%) translateY(${((1 - badge) * 10).toFixed(1)}px) scale(${(pulse * (0.7 + 0.3 * badge)).toFixed(3)})`,
          opacity: badge,
          minWidth: 52,
          boxSizing: "border-box",
          padding: "5px 12px",
          borderRadius: 9,
          textAlign: "center",
          background: accent,
          color: inkOn(accent),
          fontFamily: interStack,
          fontSize: 24,
          fontWeight: 700,
          lineHeight: 1.1,
          fontVariantNumeric: "tabular-nums",
          whiteSpace: "nowrap",
          boxShadow: `inset 0 1px 0 rgba(255,255,255,0.45), 0 6px 18px -6px ${rgba(accent, 0.6)}`,
        }}
      >
        {shown}
      </div>
    </>
  );
}
