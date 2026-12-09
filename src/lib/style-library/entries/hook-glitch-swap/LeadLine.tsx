import { interStack } from "../../shared/ink";
import { leadIn } from "./glitch-motion";

export const LEAD_LINE_HEIGHT = 1.1;
const RISE_PX = 20;
const BLUR_PX = 10;

/** The part of the hook that holds still, rising out of soft focus. */
export function LeadLine({
  text,
  time,
  size,
  top,
  color,
}: {
  text: string;
  time: number;
  size: number;
  top: number;
  color: string;
}) {
  const p = leadIn(time);
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        width: 1080,
        top,
        textAlign: "center",
        whiteSpace: "nowrap",
        opacity: Math.min(1, p * 1.4),
        transform: `translateY(${((1 - p) * RISE_PX).toFixed(2)}px)`,
        filter:
          p < 0.999 ? `blur(${((1 - p) * BLUR_PX).toFixed(2)}px)` : undefined,
        fontFamily: interStack,
        fontWeight: 700,
        fontSize: size,
        lineHeight: LEAD_LINE_HEIGHT,
        letterSpacing: "-0.03em",
        color,
        textShadow: "0 2px 22px rgba(0,0,0,0.42), 0 1px 3px rgba(0,0,0,0.3)",
      }}
    >
      {text}
    </div>
  );
}
