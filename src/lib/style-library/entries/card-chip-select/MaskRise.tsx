"use client";

import type { CSSProperties } from "react";
import { clamp01 } from "../../runtime/easing";
import { snappy } from "./chip-motion";

/**
 * The recipe's rise reveal: each word or character slides up out of its own
 * mask, so an unrisen glyph never shows below the line. `frame` is in frames
 * at 30 fps; `gap` is the frames between units.
 */
export function MaskRise({
  text,
  by,
  frame,
  start,
  each,
  gap,
  style,
}: {
  text: string;
  by: "word" | "char";
  frame: number;
  start: number;
  each: number;
  gap: number;
  style?: CSSProperties;
}) {
  const units = by === "word" ? text.split(/(\s+)/) : Array.from(text);
  const order = units.map(
    (_, i) => units.slice(0, i).filter((u) => !/^\s+$/.test(u)).length,
  );
  return (
    <span style={{ display: "inline", whiteSpace: "pre", ...style }}>
      {units.map((unit, i) => {
        if (/^\s+$/.test(unit)) return <span key={i}>{unit}</span>;
        const p = snappy(clamp01((frame - start - order[i] * gap) / each));
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              overflow: "hidden",
              verticalAlign: "top",
              padding: "0.06em 0.02em 0.22em",
              margin: "-0.06em -0.02em -0.22em",
            }}
          >
            <span
              style={{
                display: "inline-block",
                transform: `translateY(calc(${((1 - p) * 105).toFixed(2)}% + ${((1 - p) * 0.3).toFixed(3)}em))`,
              }}
            >
              {unit}
            </span>
          </span>
        );
      })}
    </span>
  );
}
