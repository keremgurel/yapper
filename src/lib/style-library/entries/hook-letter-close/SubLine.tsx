import { interStack } from "../../shared/ink";
import { subBlur, subIn, SUB_RISE_PX } from "./close-motion";

export const SUB_SIZE = 54;
export const SUB_LINE_HEIGHT = 1.2;

/** The short line under the word, rising out of soft focus once the word has closed. */
export function SubLine({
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
  const p = subIn(time);
  const blur = subBlur(time);
  return (
    <div
      style={{
        position: "absolute",
        left: 80,
        width: 920,
        top,
        textAlign: "center",
        opacity: p,
        transform: `translateY(${((1 - p) * SUB_RISE_PX).toFixed(2)}px)`,
        filter: blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : undefined,
        fontFamily: interStack,
        fontWeight: 600,
        fontSize: SUB_SIZE,
        lineHeight: SUB_LINE_HEIGHT,
        letterSpacing: "-0.01em",
        color,
        textShadow: "0 1px 16px rgba(0,0,0,0.5), 0 1px 2px rgba(0,0,0,0.35)",
      }}
    >
      {text}
    </div>
  );
}
