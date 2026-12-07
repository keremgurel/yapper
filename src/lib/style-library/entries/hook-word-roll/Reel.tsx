import type { CSSProperties } from "react";
import { ReelWord } from "./ReelWord";

interface Props {
  words: readonly string[];
  /** Reel position in rows, from `reelAt`. */
  p: number;
  motion: number;
  size: number;
  row: number;
  /** Rows of the window above the middle one. */
  above: number;
  dim: string;
  accent: string;
  style?: CSSProperties;
}

/** The window the words roll through, faded soft at top and bottom instead of a hard cut. */
export function Reel({
  words,
  p,
  motion,
  size,
  row,
  above,
  dim,
  accent,
  style,
}: Props) {
  const height = row * (above + 1.5);
  const topFade = above >= 1.5 ? row * 0.78 : row * 0.3;
  const bottomFade = row * 0.78;
  const mask = `linear-gradient(180deg, transparent 0px, #000 ${topFade}px, #000 ${height - bottomFade}px, transparent ${height}px)`;
  return (
    <div
      style={{
        position: "relative",
        height,
        overflow: "hidden",
        WebkitMaskImage: mask,
        maskImage: mask,
        ...style,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          transform: `translateY(${((above - 0.5 - p) * row).toFixed(2)}px)`,
        }}
      >
        {words.map((word, i) => (
          <ReelWord
            key={`${i}-${word}`}
            word={word}
            d={Math.abs(i - p)}
            motion={motion}
            size={size}
            row={row}
            dim={dim}
            accent={accent}
          />
        ))}
      </div>
    </div>
  );
}
