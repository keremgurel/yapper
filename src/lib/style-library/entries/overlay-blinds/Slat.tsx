"use client";

import type { ReactNode } from "react";
import { DESIGN_FRAME } from "../../runtime/design-frame";
import { faceLight } from "./blinds-motion";

/**
 * One slat: a band of the closed page turned `angle` degrees around its own
 * horizontal axis. The face is drawn only while it looks forward.
 */
export function Slat({
  top,
  height,
  angle,
  page,
}: {
  top: number;
  height: number;
  angle: number;
  page: ReactNode;
}) {
  const tilt = angle - 180;
  const light = faceLight(tilt);
  // The edge that turns toward the viewer catches the light.
  const leadEdge = tilt < 0 ? "top" : "bottom";
  const darkSide = tilt < 0 ? 0 : 180;

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top,
        width: DESIGN_FRAME.width,
        height,
        transform: `rotateX(${tilt.toFixed(3)}deg)`,
        transformOrigin: "50% 50%",
        backfaceVisibility: "hidden",
        WebkitBackfaceVisibility: "hidden",
        overflow: "hidden",
      }}
    >
      <div style={{ position: "absolute", left: 0, top: -top }}>{page}</div>
      {light.shade > 0.002 ? (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `linear-gradient(${darkSide}deg, rgba(10,10,20,${(light.shade * 0.7).toFixed(3)}) 0%, rgba(10,10,20,${light.shade.toFixed(3)}) 100%)`,
          }}
        />
      ) : null}
      {light.glint > 0.005 ? (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `rgba(255,255,255,${light.glint.toFixed(3)})`,
            mixBlendMode: "screen",
          }}
        />
      ) : null}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          [leadEdge]: 0,
          height: 2,
          background: `rgba(255,255,255,${light.edge.toFixed(3)})`,
        }}
      />
      {/* Hairline seam along the bottom so a closed wall still reads as slats. */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: 2,
          background: "rgba(0,0,0,0.14)",
        }}
      />
    </div>
  );
}
