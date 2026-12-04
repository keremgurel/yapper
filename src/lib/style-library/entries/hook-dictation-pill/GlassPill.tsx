import type { ReactNode } from "react";
import { lerp } from "../../runtime/easing";
import { rgba } from "../../shared/rgba";
import type { PillPose } from "./dictation-motion";
import { SAND } from "./palette";
import { PAD_LEFT, PAD_RIGHT, PILL_WIDTH } from "./pill-layout";

interface Props {
  left: number;
  top: number;
  height: number;
  pose: PillPose;
  glow: number;
  warm: string;
  highlight: string;
  children: ReactNode;
}

/**
 * The fixed-width frosted pill: real backdrop blur over the take, a white
 * body lighter at the top, a hairline highlight on the top edge, two warm
 * shadows that tighten as it lands, and the glow inside it, faint on the
 * left and strong on the right.
 */
export function GlassPill({
  left,
  top,
  height,
  pose,
  glow: g,
  warm,
  highlight,
  children,
}: Props) {
  const { land } = pose;
  const shadow = [
    `0 0 0 1px ${rgba(SAND.shadow, 0.07)}`,
    `inset 0 2px 0 ${rgba("#FFFFFF", 0.95)}`,
    `inset 0 -10px 24px ${rgba(SAND.innerShade, 0.22)}`,
    `0 ${lerp(10, 4, land).toFixed(1)}px ${lerp(20, 10, land).toFixed(1)}px ${rgba(SAND.shadow, 0.12)}`,
    `0 ${lerp(60, 36, land).toFixed(1)}px 70px -28px ${rgba(SAND.shadow, 0.4)}`,
    `0 0 ${60 * g}px ${rgba(highlight, 0.45 * g)}`,
  ].join(", ");

  return (
    <div
      style={{
        position: "absolute",
        left,
        top,
        width: PILL_WIDTH,
        height,
        borderRadius: Math.min(height / 2, 90),
        overflow: "hidden",
        boxSizing: "border-box",
        display: "flex",
        alignItems: "center",
        padding: `0 ${PAD_RIGHT}px 0 ${PAD_LEFT}px`,
        opacity: pose.opacity,
        transform: `scale(${pose.scale.toFixed(4)})`,
        filter:
          pose.blur > 0.05 ? `blur(${pose.blur.toFixed(2)}px)` : undefined,
        background: `linear-gradient(180deg, ${rgba(SAND.glassTop, 0.72)} 0%, ${rgba(SAND.glassMid, 0.56)} 55%, ${rgba(SAND.glassBottom, 0.62)} 100%)`,
        backdropFilter: "blur(26px) saturate(1.3)",
        WebkitBackdropFilter: "blur(26px) saturate(1.3)",
        border: `1.5px solid ${rgba("#FFFFFF", 0.85)}`,
        boxShadow: shadow,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          opacity: g,
          background: `linear-gradient(90deg, ${rgba(warm, 0)} 0%, ${rgba(warm, 0.18)} 38%, ${rgba(warm, 0.62)} 78%, ${rgba(highlight, 0.95)} 100%)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          opacity: g * 0.7,
          mixBlendMode: "screen",
          background: `radial-gradient(ellipse 34% 130% at 100% 100%, ${rgba(SAND.sheen, 0.9)} 0%, ${rgba(SAND.sheen, 0)} 70%)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: height * 0.45,
          right: height * 0.45,
          top: 3,
          height: 1.5,
          background: `linear-gradient(90deg, ${rgba("#FFFFFF", 0)}, ${rgba("#FFFFFF", 0.95)} 20%, ${rgba("#FFFFFF", 0.7)} 75%, ${rgba("#FFFFFF", 0)})`,
        }}
      />
      {children}
    </div>
  );
}
