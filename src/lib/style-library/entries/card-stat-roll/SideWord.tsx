import { faintTextShadow, interStack } from "../../shared/ink";
import type { Pose } from "./roll-motion";
import { WORD_SIZE } from "./stat-layout";

/** One of the light words either side of the number, drifting in out of blur. */
export function SideWord({
  text,
  pose,
  color,
}: {
  text: string;
  pose: Pose;
  color: string;
}) {
  return (
    <span
      style={{
        display: "inline-block",
        fontFamily: interStack,
        fontSize: WORD_SIZE,
        fontWeight: 500,
        letterSpacing: "-0.02em",
        lineHeight: 1,
        whiteSpace: "nowrap",
        color,
        textShadow: faintTextShadow,
        opacity: pose.opacity,
        transform: `translateX(${pose.x.toFixed(2)}px)`,
        filter:
          pose.blur > 0.05 ? `blur(${pose.blur.toFixed(2)}px)` : undefined,
      }}
    >
      {text}
    </span>
  );
}
