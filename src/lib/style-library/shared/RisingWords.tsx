"use client";

import type { CSSProperties } from "react";
import { ramp, stagger } from "../runtime/easing";
import { useStyleClock } from "../runtime/style-runtime";
import { blurRise } from "./blur-rise";

/**
 * A line whose words rise out of soft focus one after another: the
 * blur-slide entrance for titles. Times are seconds on the block's clock.
 */
export function RisingWords({
  text,
  size,
  startS,
  gapS,
  wordS,
  style,
}: {
  text: string;
  size: number;
  startS: number;
  gapS: number;
  wordS: number;
  style?: CSSProperties;
}) {
  const { time } = useStyleClock();
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        columnGap: "0.24em",
        fontSize: size,
        textAlign: "center",
        ...style,
      }}
    >
      {words.map((word, i) => (
        <span
          key={i}
          style={blurRise(
            ramp(
              time,
              startS + stagger(i, words.length, gapS * (words.length - 1)),
              wordS,
            ),
            0.38 * size,
            0.1 * size,
          )}
        >
          {word}
        </span>
      ))}
    </div>
  );
}
