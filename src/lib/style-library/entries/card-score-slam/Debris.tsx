"use client";

import { rgba } from "../../shared/rgba";
import { shardPoses, sparkPoses } from "./burst-motion";

/** The sparks, drawn under the card. */
export function Sparks({ frame, color }: { frame: number; color: string }) {
  return (
    <>
      {sparkPoses(frame).map((s, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: s.x - s.length / 2,
            top: s.y - 2,
            width: s.length,
            height: 4,
            borderRadius: 2,
            background: `linear-gradient(90deg, ${rgba("#FFF3D6", 0)}, #FFFAF0)`,
            transform: `rotate(${s.angleDeg.toFixed(1)}deg)`,
            opacity: s.opacity,
            boxShadow: `0 0 10px ${rgba(color, 0.8)}`,
          }}
        />
      ))}
    </>
  );
}

/** The shards, drawn over the card as if they broke off the surface it hit. */
export function Shards({
  frame,
  color,
  edgeX,
  edgeY,
}: {
  frame: number;
  color: string;
  edgeX: number;
  edgeY: number;
}) {
  return (
    <>
      {shardPoses(frame, edgeX, edgeY).map((s, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: s.x - s.size / 2,
            top: s.y - s.size / 2,
            width: s.size,
            height: s.size,
            clipPath: `polygon(${s.polygon})`,
            background: s.accent
              ? `linear-gradient(135deg, ${rgba(color, 0.55)}, ${color} 45%, #FFF3CF 55%, ${rgba(color, 0.7)})`
              : `linear-gradient(135deg, ${rgba("#FFFFFF", 0.9)}, ${rgba("#C9CCD4", 0.55)})`,
            opacity: s.opacity,
            transform: `rotate(${s.rotateDeg.toFixed(1)}deg) scaleY(${s.flip.toFixed(3)})`,
            filter: s.soft ? "blur(2px)" : undefined,
          }}
        />
      ))}
    </>
  );
}
