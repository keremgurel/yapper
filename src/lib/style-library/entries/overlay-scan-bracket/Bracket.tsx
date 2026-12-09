import type { CSSProperties } from "react";
import { rgba } from "../../shared/rgba";
import type { BracketPose } from "./scan-motion";
import { mixHex } from "../../shared/mix-hex";

export type Corner = "tl" | "tr" | "bl" | "br";

const THICK = 9;
const ROUND = 18;

/**
 * One corner bracket, an L with a rounded elbow, sitting on its corner of
 * the box and pushed out along its diagonal by `pose.out`. It goes white on
 * the lock flash and keeps a dark shadow so it reads over a bright take.
 */
export function Bracket({
  corner,
  arm,
  pose,
  flash,
  accent,
}: {
  corner: Corner;
  arm: number;
  pose: BracketPose;
  flash: number;
  accent: string;
}) {
  const top = corner[0] === "t";
  const left = corner[1] === "l";
  const sx = left ? -1 : 1;
  const sy = top ? -1 : 1;
  const color = mixHex(accent, "#FFFFFF", 0.75 * flash);
  const line = `${THICK}px solid ${color}`;
  const style: CSSProperties = {
    position: "absolute",
    width: arm,
    height: arm,
    [top ? "top" : "bottom"]: -THICK / 2,
    [left ? "left" : "right"]: -THICK / 2,
    [top ? "borderTop" : "borderBottom"]: line,
    [left ? "borderLeft" : "borderRight"]: line,
    [`border${top ? "Top" : "Bottom"}${left ? "Left" : "Right"}Radius`]: ROUND,
    transform: `translate(${(sx * pose.out).toFixed(2)}px, ${(sy * pose.out * 0.62).toFixed(2)}px)`,
    opacity: pose.opacity,
    filter: [
      pose.blur > 0.3 ? `blur(${pose.blur.toFixed(2)}px)` : "",
      `drop-shadow(0 2px 6px ${rgba("#000000", 0.45)})`,
      `drop-shadow(0 0 ${(10 + 14 * flash).toFixed(1)}px ${rgba(accent, 0.55 + 0.4 * flash)})`,
    ]
      .filter(Boolean)
      .join(" "),
  };
  return <div style={style} />;
}
