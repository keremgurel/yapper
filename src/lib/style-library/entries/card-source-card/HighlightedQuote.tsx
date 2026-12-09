import type { CSSProperties } from "react";
import { PAPER } from "./paper";
import type { QuoteParts } from "./quote-parts";

/**
 * The quote with its key phrase marked: a highlighter band in the accent
 * colour sweeps across the phrase, sitting low behind the letters the way
 * a real marker does, and the phrase turns from body grey to full ink.
 */
export function HighlightedQuote({
  parts,
  size,
  highlight,
  accent,
  style,
}: {
  parts: QuoteParts;
  size: number;
  highlight: number;
  accent: string;
  style: CSSProperties;
}) {
  return (
    <div
      style={{
        ...style,
        fontSize: size,
        fontWeight: 500,
        lineHeight: 1.32,
        letterSpacing: "-0.015em",
        color: PAPER.body,
        textWrap: "pretty",
      }}
    >
      {"“"}
      {parts.before}
      {parts.marked ? (
        <span
          style={{
            color: highlight > 0.5 ? PAPER.ink : PAPER.body,
            fontWeight: 600,
            backgroundImage: `linear-gradient(${accent}, ${accent})`,
            backgroundRepeat: "no-repeat",
            backgroundPosition: "0 88%",
            backgroundSize: `${(highlight * 100).toFixed(2)}% 70%`,
            boxDecorationBreak: "clone",
            WebkitBoxDecorationBreak: "clone",
            padding: "0 6px",
            margin: "0 -6px",
            borderRadius: 6,
          }}
        >
          {parts.marked}
        </span>
      ) : null}
      {parts.after}
      {"”"}
    </div>
  );
}
