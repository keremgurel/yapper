import { interStack } from "../../shared/ink";
import { lineBlur, lineIn, LINE_RISE_PX } from "./mask-motion";

export const LINE_SIZE = 56;
export const LINE_LINE_HEIGHT = 1.2;

/** The smaller line that sets under the word, rising out of soft focus. */
export function UnderLine({
  text,
  time,
  top,
  color,
}: {
  text: string;
  time: number;
  top: number;
  color: string;
}) {
  const p = lineIn(time);
  const blur = lineBlur(time);
  return (
    <div
      style={{
        position: "absolute",
        left: 80,
        width: 920,
        top,
        textAlign: "center",
        opacity: p,
        transform: `translateY(${((1 - p) * LINE_RISE_PX).toFixed(2)}px)`,
        filter: blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : undefined,
        fontFamily: interStack,
        fontWeight: 600,
        fontSize: LINE_SIZE,
        lineHeight: LINE_LINE_HEIGHT,
        letterSpacing: "-0.02em",
        color,
        textShadow: "0 1px 18px rgba(0,0,0,0.5), 0 1px 2px rgba(0,0,0,0.35)",
      }}
    >
      {text}
    </div>
  );
}
