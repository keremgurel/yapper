import type { ReactNode } from "react";
import type { Pose } from "./slot-motion";
import { blurFilter } from "./VerticalBlur";

/** Places a pose on the slot's centre line, tipping around the pill's top (arriving) or bottom (leaving) edge. */
export function Flying({
  pose,
  origin,
  blurId,
  children,
}: {
  pose: Pose;
  origin: "top" | "bottom";
  blurId: string;
  children: ReactNode;
}) {
  if (pose.opacity <= 0.001) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: "50%",
        top: "50%",
        transformOrigin: origin === "top" ? "50% 0%" : "50% 100%",
        transform: `translate(-50%, -50%) translateY(${pose.y.toFixed(2)}px) rotateX(${pose.rotateX.toFixed(2)}deg) scale(${pose.scale.toFixed(4)})`,
        opacity: pose.opacity,
        filter: blurFilter(blurId, pose.blur),
      }}
    >
      {children}
    </div>
  );
}
