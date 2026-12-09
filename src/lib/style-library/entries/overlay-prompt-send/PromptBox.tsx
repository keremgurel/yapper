import type { ReactNode } from "react";
import { rgba } from "../../shared/rgba";
import { BOX_LEFT, BOX_W, PAD_TOP, PAD_X, RADIUS } from "./prompt-layout";
import type { BoxPose } from "./prompt-timeline";

/**
 * The frosted prompt box: near-white glass with real backdrop blur, a
 * hairline highlight on top, a soft drop shadow and a blue outer glow that
 * breathes a little while the prompt is sending.
 */
export function PromptBox({
  top,
  height,
  pose,
  accent,
  boxColor,
  glow,
  text,
  toolbar,
}: {
  top: number;
  height: number;
  pose: BoxPose;
  accent: string;
  boxColor: string;
  glow: number;
  text: ReactNode;
  toolbar: ReactNode;
}) {
  return (
    <div
      style={{
        position: "absolute",
        left: BOX_LEFT,
        top,
        width: BOX_W,
        height,
        borderRadius: RADIUS,
        boxSizing: "border-box",
        opacity: pose.opacity,
        transform: `translateY(${pose.rise.toFixed(2)}px) scale(${pose.scale.toFixed(4)})`,
        filter:
          pose.blur > 0.05 ? `blur(${pose.blur.toFixed(2)}px)` : undefined,
        background: `linear-gradient(180deg, ${rgba(boxColor, 0.99)} 0%, ${rgba(boxColor, 0.965)} 100%)`,
        backdropFilter: "blur(28px) saturate(1.3)",
        WebkitBackdropFilter: "blur(28px) saturate(1.3)",
        border: `1.5px solid ${rgba("#FFFFFF", 0.9)}`,
        boxShadow: [
          `inset 0 2px 0 ${rgba("#FFFFFF", 1)}`,
          `0 0 0 2px ${rgba(accent, 0.18 + 0.12 * glow)}`,
          `0 0 ${50 + 20 * glow}px ${rgba(accent, 0.34 + 0.16 * glow)}`,
          `0 0 ${130 + 40 * glow}px ${rgba(accent, 0.2 + 0.1 * glow)}`,
          `0 30px 60px -24px ${rgba("#0A1430", 0.45)}`,
        ].join(", "),
      }}
    >
      <div
        style={{
          position: "absolute",
          left: PAD_X,
          right: PAD_X,
          top: PAD_TOP,
        }}
      >
        {text}
      </div>
      <div
        style={{
          position: "absolute",
          left: 30,
          right: 30,
          bottom: 30,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        {toolbar}
      </div>
    </div>
  );
}
