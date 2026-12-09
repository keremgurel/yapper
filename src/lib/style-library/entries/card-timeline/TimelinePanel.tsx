import type { ReactNode } from "react";
import { rgba } from "../../shared/rgba";
import { PANEL } from "./panel-geometry";

/**
 * The dark glass card the timeline runs across, with a soft accent light
 * where the current stop sits. Its contents fade out at the left and right
 * edges, so stops slide in and out instead of being cut.
 */
export function TimelinePanel({
  centerY,
  pose,
  accent,
  children,
}: {
  centerY: number;
  pose: { rise: number; scale: number; blur: number; opacity: number };
  accent: string;
  children: ReactNode;
}) {
  const fade =
    "linear-gradient(90deg, transparent 0px, #000 150px, #000 calc(100% - 150px), transparent 100%)";
  return (
    <div
      style={{
        position: "absolute",
        left: (1080 - PANEL.width) / 2,
        top: centerY - PANEL.height / 2,
        width: PANEL.width,
        height: PANEL.height,
        borderRadius: PANEL.radius,
        opacity: pose.opacity,
        transform: `translateY(${pose.rise.toFixed(2)}px) scale(${pose.scale.toFixed(4)})`,
        filter: pose.blur > 0.3 ? `blur(${pose.blur.toFixed(2)}px)` : undefined,
        background: [
          `radial-gradient(ellipse 34% 70% at 50% 46%, ${rgba(accent, 0.16)} 0%, ${rgba(accent, 0)} 100%)`,
          `linear-gradient(180deg, ${rgba("#FFFFFF", 0.09)} 0%, ${rgba("#FFFFFF", 0.02)} 55%)`,
          rgba("#121317", 0.8),
        ].join(", "),
        backdropFilter: "blur(26px) saturate(1.3)",
        WebkitBackdropFilter: "blur(26px) saturate(1.3)",
        border: `1.5px solid ${rgba("#FFFFFF", 0.13)}`,
        boxShadow: `inset 0 1.5px 0 ${rgba("#FFFFFF", 0.2)}, 0 40px 90px -24px ${rgba("#000000", 0.7)}`,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          overflow: "hidden",
          borderRadius: PANEL.radius,
          maskImage: fade,
          WebkitMaskImage: fade,
        }}
      >
        {children}
      </div>
    </div>
  );
}
