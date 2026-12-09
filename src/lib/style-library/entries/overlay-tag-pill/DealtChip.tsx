import { rgba } from "../../shared/rgba";
import { FONT_SIZE, PAD, padLeft, padRight } from "./tag-layout";
import type { DealPose } from "./tag-motion";

/**
 * One of the chips dealt in beside the first: dark glass with white words
 * and an accent dot, flying in turned and springing flat into its spot.
 */
export function DealtChip({
  text,
  left,
  top,
  pose,
  accent,
}: {
  text: string;
  left: number;
  top: number;
  pose: DealPose;
  accent: string;
}) {
  const dot = PAD.dot * FONT_SIZE;
  return (
    <div
      style={{
        position: "absolute",
        left: left - padLeft(),
        top,
        display: "flex",
        alignItems: "center",
        gap: PAD.dotGap * FONT_SIZE,
        padding: `${PAD.y * FONT_SIZE}px ${padRight()}px ${PAD.y * FONT_SIZE}px ${PAD.left * FONT_SIZE}px`,
        borderRadius: 999,
        whiteSpace: "nowrap",
        color: "#FFFFFF",
        opacity: pose.opacity,
        transform: `translateY(-50%) translate(${pose.dx.toFixed(2)}px, ${pose.dy.toFixed(2)}px) rotate(${pose.rotateDeg.toFixed(3)}deg) scale(${pose.scale.toFixed(4)})`,
        filter: pose.blur > 0.3 ? `blur(${pose.blur.toFixed(2)}px)` : undefined,
        background: `linear-gradient(180deg, ${rgba("#FFFFFF", 0.16)} 0%, ${rgba("#FFFFFF", 0.04)} 55%), ${rgba("#15171C", 0.72)}`,
        backdropFilter: "blur(22px) saturate(1.4)",
        WebkitBackdropFilter: "blur(22px) saturate(1.4)",
        border: `1.5px solid ${rgba("#FFFFFF", 0.18)}`,
        boxShadow: `inset 0 1.5px 0 ${rgba("#FFFFFF", 0.3)}, 0 14px 36px ${rgba("#000000", 0.38)}`,
      }}
    >
      <span
        style={{
          width: dot,
          height: dot,
          borderRadius: "50%",
          background: accent,
          flexShrink: 0,
          boxShadow: `0 0 12px ${rgba(accent, 0.7)}`,
        }}
      />
      {text}
    </div>
  );
}
