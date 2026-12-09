import { interStack } from "../../shared/ink";
import { rgba } from "../../shared/rgba";
import { gradientFor } from "./avatar-palette";
import type { FacePose } from "./queue-motion";

export const AVATAR = 220;

/**
 * A drawn portrait: a round gradient with a soft light from the top left,
 * a shade along the bottom, the person's initials and a thin white ring.
 */
export function Avatar({
  initials,
  index,
  pose,
}: {
  initials: string;
  index: number;
  pose: FacePose;
}) {
  const [light, deep] = gradientFor(index);
  return (
    <div
      style={{
        position: "absolute",
        left: -AVATAR / 2,
        top: pose.y - AVATAR / 2,
        width: AVATAR,
        height: AVATAR,
        borderRadius: "50%",
        boxSizing: "border-box",
        border: `4px solid ${rgba("#FFFFFF", 0.35 + 0.45 * pose.focus)}`,
        background: [
          `radial-gradient(circle at 32% 24%, ${rgba("#FFFFFF", 0.55)} 0%, ${rgba("#FFFFFF", 0)} 46%)`,
          `radial-gradient(circle at 50% 120%, ${rgba("#000000", 0.18)} 0%, ${rgba("#000000", 0)} 60%)`,
          `linear-gradient(150deg, ${light} 0%, ${deep} 100%)`,
        ].join(", "),
        boxShadow: `0 ${18 * pose.focus}px ${44 * pose.focus}px ${rgba("#000000", 0.32 * pose.focus)}, inset 0 -6px 16px ${rgba("#000000", 0.08)}`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        opacity: pose.opacity,
        transform: `scale(${pose.scale.toFixed(4)})`,
        filter:
          pose.blur > 0.05 ? `blur(${pose.blur.toFixed(2)}px)` : undefined,
        fontFamily: interStack,
        fontSize: 78,
        fontWeight: 600,
        letterSpacing: "-0.03em",
        color: "#FFFFFF",
        textShadow: `0 2px 8px ${rgba(deep, 0.6)}`,
      }}
    >
      {initials}
    </div>
  );
}
