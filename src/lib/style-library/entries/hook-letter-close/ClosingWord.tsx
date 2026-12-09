import { interStack } from "../../shared/ink";
import type { CloseLayout } from "./close-layout";
import { letterOpacity, spread, wordBlur, wordScale } from "./close-motion";

export const WORD_LINE_HEIGHT = 1.0;

/**
 * The big word, one span per letter so each can be pushed apart. The letters
 * keep their real tight layout; the spread is a sideways offset about the
 * middle letter, so the closed word is exactly the browser's own spacing.
 */
export function ClosingWord({
  layout,
  time,
  top,
  color,
}: {
  layout: CloseLayout;
  time: number;
  top: number;
  color: string;
}) {
  const { letters, size, spreadPx } = layout;
  const middle = (letters.length - 1) / 2;
  const open = spread(time);
  const scale = wordScale(time);
  const blur = wordBlur(time) / scale;
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top,
        width: 1080,
        display: "flex",
        justifyContent: "center",
        whiteSpace: "pre",
        fontFamily: interStack,
        fontWeight: 900,
        fontSize: size,
        lineHeight: WORD_LINE_HEIGHT,
        letterSpacing: "-0.045em",
        color,
        transform: `scale(${scale.toFixed(4)})`,
        filter: blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : undefined,
        textShadow: "0 2px 26px rgba(0,0,0,0.4), 0 1px 3px rgba(0,0,0,0.3)",
      }}
    >
      {letters.map((letter, i) => (
        <span
          key={i}
          style={{
            display: "inline-block",
            opacity: letterOpacity(time, i, letters.length),
            transform: `translateX(${((i - middle) * open * spreadPx).toFixed(2)}px)`,
          }}
        >
          {letter}
        </span>
      ))}
    </div>
  );
}
