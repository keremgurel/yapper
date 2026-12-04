"use client";

import { faintTextShadow, interStack } from "../../shared/ink";
import { TITLE, titleIn } from "./carry-motion";

const SIZE = 72;

/**
 * The title beside the frame, sitting on the line as its baseline. Each word
 * rises out of a mask, 6 frames after the one before, as the recipe's caption
 * lines do.
 */
export function FrameTitle({
  frame,
  lineY,
  text,
}: {
  frame: number;
  lineY: number;
  text: string;
}) {
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length === 0) return null;

  return (
    <div
      style={{
        position: "absolute",
        left: TITLE.x,
        width: TITLE.width,
        bottom: 1920 - lineY + 26,
        display: "flex",
        flexWrap: "wrap",
        columnGap: "0.24em",
        fontFamily: interStack,
        fontSize: SIZE,
        fontWeight: 800,
        lineHeight: 1,
        letterSpacing: "-0.035em",
        color: "#FFFFFF",
        textShadow: faintTextShadow,
      }}
    >
      {words.map((word, k) => (
        <span
          key={k}
          style={{
            display: "inline-block",
            overflow: "hidden",
            padding: "0.04em 0 0.14em",
            margin: "-0.04em 0 -0.14em",
          }}
        >
          <span
            style={{
              display: "inline-block",
              transform: `translateY(${((1 - titleIn(frame, k + 0.5)) * 115).toFixed(2)}%)`,
            }}
          >
            {word}
          </span>
        </span>
      ))}
    </div>
  );
}
