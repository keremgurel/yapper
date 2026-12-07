"use client";

import { interStack } from "../../shared/ink";
import type { DigitPose } from "./dial-motion";
import { SPEED_BOX, SpeedBlur } from "./SpeedBlur";

/** The shared type of the dial's numbers and the landing number, so it lands as the same glyphs. */
export const digitType = {
  fontFamily: interStack,
  fontWeight: 800,
  lineHeight: 1,
  letterSpacing: "-0.03em",
  fontVariantNumeric: "tabular-nums",
  whiteSpace: "nowrap",
} as const;

/** One number on the dial, turned to lie along it, blurred along its path while it moves fast. */
export function DialDigit({
  label,
  pose,
  velocity,
  color,
}: {
  label: string;
  pose: DigitPose;
  velocity: { vx: number; vy: number };
  color: string;
}) {
  const shiftX = -50 * (1 - pose.anchor);
  return (
    <SpeedBlur x={pose.x} y={pose.y} vx={velocity.vx} vy={velocity.vy}>
      <div
        style={{
          ...digitType,
          position: "absolute",
          left: SPEED_BOX / 2,
          top: SPEED_BOX / 2,
          fontSize: pose.size,
          color,
          opacity: pose.opacity,
          transform: `translate(${shiftX.toFixed(2)}%, -50%) rotate(${pose.rotateDeg.toFixed(3)}deg)`,
          filter:
            pose.blurPx > 0.05
              ? `blur(${pose.blurPx.toFixed(2)}px)`
              : undefined,
          textShadow: "0 2px 18px rgba(0,0,0,0.35)",
        }}
      >
        {label}
      </div>
    </SpeedBlur>
  );
}
