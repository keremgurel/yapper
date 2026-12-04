"use client";

import { rgba } from "../../shared/rgba";
import { ringPose } from "./burst-motion";

/**
 * The shock ring around the landing point: a faint white pressure band inside it so
 * it reads over a bright take, a soft glow in the burst colour and a thin
 * white core that gets thinner as it spreads.
 */
export function ImpactRing({ frame, color }: { frame: number; color: string }) {
  const ring = ringPose(frame);
  if (!ring) return null;
  const d = ring.diameter;
  const glow = 30 + ring.spread * 40;
  const circle = (size: number) =>
    ({
      position: "absolute",
      left: -size / 2,
      top: -size / 2,
      width: size,
      height: size,
      borderRadius: "50%",
      boxSizing: "border-box",
    }) as const;

  return (
    <>
      <div
        style={{
          ...circle(d),
          background: `radial-gradient(circle closest-side, ${rgba("#FFFFFF", 0)} 62%, ${rgba("#FFFFFF", ring.pressure)} 92%, ${rgba("#FFFFFF", 0)} 100%)`,
        }}
      />
      <div
        style={{
          ...circle(d),
          opacity: ring.opacity,
          boxShadow: `0 0 ${glow.toFixed(0)}px ${(6 + ring.spread * 8).toFixed(0)}px ${rgba(color, 0.35)}, inset 0 0 ${glow.toFixed(0)}px ${rgba(color, 0.22)}`,
        }}
      />
      <div
        style={{
          ...circle(d),
          opacity: ring.opacity,
          border: `${ring.stroke.toFixed(2)}px solid ${rgba("#FFFAF0", 0.95)}`,
        }}
      />
    </>
  );
}
