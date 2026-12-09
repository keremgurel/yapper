import { faintTextShadow, interStack } from "../../shared/ink";
import type { Pose } from "./roll-motion";

/**
 * The big number. The final value is laid out clear so the line keeps its
 * width and baseline from the first frame; the counting value is drawn over
 * it, centred, so the words beside it never move as digits are added.
 */
export function CountingNumber({
  finalText,
  shownText,
  size,
  pose,
  color,
}: {
  finalText: string;
  shownText: string;
  size: number;
  pose: Pose;
  color: string;
}) {
  return (
    <span
      style={{
        position: "relative",
        display: "inline-block",
        fontFamily: interStack,
        fontSize: size,
        fontWeight: 800,
        letterSpacing: "-0.055em",
        lineHeight: 1,
        fontVariantNumeric: "tabular-nums",
        whiteSpace: "nowrap",
      }}
    >
      <span style={{ color: "transparent" }}>{finalText}</span>
      <span
        style={{
          position: "absolute",
          left: "50%",
          top: 0,
          color,
          textShadow: faintTextShadow,
          opacity: pose.opacity,
          transform: `translateX(-50%) scale(${pose.scale.toFixed(4)})`,
          transformOrigin: "50% 60%",
          filter:
            pose.blur > 0.05 ? `blur(${pose.blur.toFixed(2)}px)` : undefined,
        }}
      >
        {shownText}
      </span>
    </span>
  );
}
