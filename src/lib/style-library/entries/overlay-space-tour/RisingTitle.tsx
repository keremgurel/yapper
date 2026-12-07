"use client";

import { interStack } from "../../shared/ink";
import { letterRise } from "./reveal";

/**
 * A card title whose letters rise one after another from under their line.
 * Each word clips its own letters, so the line reads as a slot they come
 * up out of.
 */
export function RisingTitle({
  text,
  frame,
  startAt,
  color,
}: {
  text: string;
  frame: number;
  startAt: number;
  color: string;
}) {
  let k = 0;
  return (
    <div
      style={{
        fontFamily: interStack,
        fontSize: 112,
        fontWeight: 800,
        lineHeight: 1.02,
        letterSpacing: "-0.035em",
        color,
        display: "flex",
        flexWrap: "wrap",
        columnGap: "0.24em",
        overflowWrap: "anywhere",
      }}
    >
      {text
        .split(/\s+/)
        .filter(Boolean)
        .map((word, w) => (
          <span
            key={w}
            style={{
              display: "inline-block",
              overflow: "hidden",
              paddingBottom: "0.14em",
              marginBottom: "-0.14em",
            }}
          >
            {Array.from(word).map((char, c) => {
              const p = letterRise(frame, startAt, k);
              k += 1;
              return (
                <span
                  key={c}
                  style={{
                    display: "inline-block",
                    transform: `translateY(${((1 - p) * 110).toFixed(1)}%)`,
                  }}
                >
                  {char}
                </span>
              );
            })}
          </span>
        ))}
    </div>
  );
}
