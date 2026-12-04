"use client";

import type { TimedWord } from "../../format/content-spec";
import { rgba } from "../../shared/rgba";
import {
  fillMask,
  fillProgress,
  mixHex,
  readingLine,
  settleProgress,
} from "./karaoke-motion";

/** How see-through a word is before it is said: enough to read ahead, faint enough that the fill shows. */
const UNLIT_ALPHA = 0.45;

interface KaraokeWordProps {
  word: TimedWord;
  time: number;
  unlitColor: string;
  litColor: string;
  spokenColor: string;
  showLine: boolean;
  /** The reading line's thickness, from the type size. */
  lineHeight: number;
}

/**
 * One word drawn twice in the same place: see-through underneath, and on top
 * the same word in colour, revealed left to right as it is said.
 */
export function KaraokeWord({
  word,
  time,
  unlitColor,
  litColor,
  spokenColor,
  showLine,
  lineHeight,
}: KaraokeWordProps) {
  const p = fillProgress(time, word);
  const mask = fillMask(p);
  const line = showLine ? readingLine(time, word) : null;

  return (
    <span style={{ position: "relative", display: "inline-block" }}>
      <span style={{ color: rgba(unlitColor, UNLIT_ALPHA) }}>{word.text}</span>
      {p > 0 && (
        <span
          style={{
            position: "absolute",
            inset: 0,
            color: mixHex(litColor, spokenColor, settleProgress(time, word)),
            WebkitMaskImage: mask,
            maskImage: mask,
          }}
        >
          {word.text}
        </span>
      )}
      {line && (
        <span
          style={{
            position: "absolute",
            bottom: -lineHeight * 0.4,
            height: lineHeight,
            borderRadius: lineHeight / 2,
            left: `${line.left.toFixed(2)}%`,
            width: `${line.width.toFixed(2)}%`,
            background: litColor,
            boxShadow: `0 2px 10px ${rgba(litColor, 0.35)}`,
          }}
        />
      )}
    </span>
  );
}
