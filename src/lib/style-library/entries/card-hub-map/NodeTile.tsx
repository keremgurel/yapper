"use client";

import { faintTextShadow, interStack } from "../../shared/ink";
import { rgba } from "../../shared/rgba";
import { LABEL_W, TILE } from "./hub-geometry";
import type { HubFrame } from "./hub-motion";
import { initials } from "./nodes";

/**
 * One app: a rounded white tile with its initials and the name under it. It
 * pops in with one overshoot, then takes the pipe's colour as a glow once
 * connected.
 */
export function NodeTile({
  label,
  at,
  motion,
  tint,
}: {
  label: string;
  at: readonly [number, number];
  motion: HubFrame;
  tint: string;
}) {
  if (motion.iconAppear <= 0) return null;
  const pop = motion.iconPop;
  return (
    <div
      style={{
        position: "absolute",
        left: at[0] - LABEL_W / 2,
        top: at[1] - TILE / 2,
        width: LABEL_W,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        opacity: Math.min(1, motion.iconAppear * 2.2),
        transform: `translateY(${((1 - pop) * 22).toFixed(2)}px) scale(${(0.72 + 0.28 * pop).toFixed(4)})`,
        fontFamily: interStack,
      }}
    >
      <div
        style={{
          width: TILE,
          height: TILE,
          borderRadius: 28,
          background: "linear-gradient(180deg, #FFFFFF 0%, #F1F1F4 100%)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 44,
          fontWeight: 800,
          letterSpacing: "-0.04em",
          color: "#1D1E25",
          boxShadow: [
            "inset 0 1px 0 rgba(255,255,255,1)",
            "inset 0 -2px 4px rgba(20,22,40,0.08)",
            "0 0 0 1px rgba(255,255,255,0.4)",
            "0 18px 40px -12px rgba(0,0,0,0.7)",
            `0 0 ${(18 + motion.nodeOn * 40).toFixed(1)}px ${rgba(tint, 0.44 * Math.min(1, motion.nodeOn))}`,
          ].join(", "),
        }}
      >
        {initials(label)}
      </div>
      <div
        style={{
          marginTop: 10,
          maxWidth: LABEL_W,
          fontSize: 26,
          fontWeight: 600,
          lineHeight: 1.2,
          color: "#FFFFFF",
          textShadow: faintTextShadow,
          whiteSpace: "nowrap",
          overflow: "hidden",
          textOverflow: "ellipsis",
        }}
      >
        {label}
      </div>
    </div>
  );
}
