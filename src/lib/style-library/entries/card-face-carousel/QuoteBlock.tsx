import { faintTextShadow, interStack } from "../../shared/ink";
import { rgba } from "../../shared/rgba";
import type { QuoteShown } from "./queue-motion";

export const QUOTE_W = 560;

/** What the person in focus said, big, with their name under it. */
export function QuoteBlock({
  quote,
  name,
  shown,
  color,
}: {
  quote: string;
  name: string;
  shown: QuoteShown;
  color: string;
}) {
  if (shown.opacity <= 0) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        width: QUOTE_W,
        top: 0,
        transform: `translateY(calc(-50% + ${shown.rise.toFixed(2)}px))`,
        opacity: shown.opacity,
        filter:
          shown.blur > 0.05 ? `blur(${shown.blur.toFixed(2)}px)` : undefined,
        fontFamily: interStack,
        color,
        textShadow: faintTextShadow,
      }}
    >
      <div
        style={{
          fontSize: 54,
          fontWeight: 700,
          lineHeight: 1.12,
          letterSpacing: "-0.025em",
          textWrap: "balance",
          // Hanging punctuation: the opening quote sits outside the text's left edge.
          textIndent: "-0.4em",
        }}
      >
        {`“${quote}”`}
      </div>
      {name ? (
        <div
          style={{
            marginTop: 22,
            fontSize: 40,
            fontWeight: 500,
            letterSpacing: "-0.01em",
            color: rgba(color, 0.72),
          }}
        >
          {name}
        </div>
      ) : null}
    </div>
  );
}
