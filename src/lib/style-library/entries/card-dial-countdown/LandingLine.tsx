"use client";

import { easeOutSettle, ramp } from "../../runtime/easing";
import { mixHex } from "../hook-dictation-pill/mix-hex";
import { digitType } from "./DialDigit";
import { accentTint, wordWindows } from "./dial-motion";
import { MARGIN, TITLE_LINE_HEIGHT } from "./layout";

/**
 * The line the number lands in. Its first place is an unseen copy of the
 * number, so the words flow after the spot the real one flies to. Words come
 * out of soft focus in overlapping windows, and the last one turns accent.
 */
export function LandingLine({
  frame,
  top,
  size,
  number,
  text,
  color,
  accent,
}: {
  frame: number;
  top: number;
  size: number;
  number: string;
  text: string;
  color: string;
  accent: string;
}) {
  const words = text.split(/\s+/).filter(Boolean);
  const windows = wordWindows(words.length);
  const tint = accentTint(frame, words.length);
  return (
    <div
      style={{
        ...digitType,
        position: "absolute",
        left: MARGIN,
        right: MARGIN,
        top,
        display: "flex",
        flexWrap: "wrap",
        columnGap: "0.24em",
        fontSize: size,
        lineHeight: TITLE_LINE_HEIGHT,
        whiteSpace: "normal",
        color,
        textShadow: "0 2px 18px rgba(0,0,0,0.35)",
      }}
    >
      <span style={{ visibility: "hidden", lineHeight: 1 }}>{number}</span>
      {words.map((word, i) => {
        const p = ramp(
          frame,
          windows[i].start,
          windows[i].length,
          easeOutSettle,
        );
        const last = i === words.length - 1;
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              opacity: p,
              transform: `translateY(${((1 - p) * 0.12).toFixed(3)}em)`,
              filter:
                p < 0.999 ? `blur(${((1 - p) * 10).toFixed(2)}px)` : undefined,
              color: last ? mixHex(color, accent, tint) : undefined,
            }}
          >
            {word}
          </span>
        );
      })}
    </div>
  );
}
