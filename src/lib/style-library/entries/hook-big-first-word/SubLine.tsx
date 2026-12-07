import { interStack } from "../../shared/ink";
import { rgba } from "../../shared/rgba";
import { MARGIN, TEXT_WIDTH } from "./hook-layout";
import { SUB_RISE_PX } from "./lead-motion";

export const SUB_SIZE = 40;
export const SUB_LINE_HEIGHT = 1.25;

/** The smaller line under the hook, fading in and rising as the hook lifts. */
export function SubLine({
  text,
  top,
  lift,
  color,
}: {
  text: string;
  top: number;
  lift: number;
  color: string;
}) {
  return (
    <div
      style={{
        position: "absolute",
        left: MARGIN,
        width: TEXT_WIDTH,
        top,
        opacity: lift,
        transform: `translateY(${((1 - lift) * SUB_RISE_PX).toFixed(2)}px)`,
        fontFamily: interStack,
        fontWeight: 500,
        fontSize: SUB_SIZE,
        lineHeight: SUB_LINE_HEIGHT,
        letterSpacing: "-0.01em",
        color: rgba(color, 0.78),
        textShadow: "0 1px 14px rgba(0,0,0,0.5), 0 1px 2px rgba(0,0,0,0.35)",
      }}
    >
      {text}
    </div>
  );
}
