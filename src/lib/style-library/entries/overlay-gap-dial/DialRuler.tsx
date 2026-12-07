"use client";

import type { ReactNode } from "react";
import { interStack } from "../../shared/ink";
import { rgba } from "../../shared/rgba";
import { GROUP } from "./dial-layout";
import type { DialScale } from "./dial-scale";
import { SELECT_WHITE } from "./dial-paint";

const W = GROUP.rulerW;

/**
 * The dial's tick ruler. Ticks scroll past a fixed accent needle as the value
 * changes; labels near the needle step aside, both ends fade out.
 */
export function DialRuler({
  scale,
  value,
  opacity,
  heat,
  accent,
}: {
  scale: DialScale;
  value: number;
  opacity: number;
  heat: number;
  accent: string;
}) {
  const minor = scale.major / 5;
  const reach = W / 2 / scale.unitPx + minor;
  const first = Math.ceil((value - reach) / minor);
  const last = Math.floor((value + reach) / minor);
  const marks: ReactNode[] = [];
  for (let k = first; k <= last; k += 1) {
    const u = Number((k * minor).toPrecision(10));
    const x = W / 2 + (u - value) * scale.unitPx;
    const edge = Math.max(0, Math.min(1, Math.min(x, W - x) / 130));
    const major = k % 5 === 0;
    const ink = u < 0 ? 0.1 : major ? 0.6 : 0.3;
    marks.push(
      <div
        key={k}
        style={{
          position: "absolute",
          left: x - 1,
          bottom: 0,
          width: 2,
          height: major ? 26 : 12,
          borderRadius: 1,
          background: rgba(SELECT_WHITE, ink),
          opacity: edge,
        }}
      />,
    );
    if (major && u >= 0) {
      const near = Math.abs(x - W / 2);
      marks.push(
        <div
          key={`l${k}`}
          style={{
            position: "absolute",
            left: x,
            bottom: 34,
            transform: "translateX(-50%)",
            fontFamily: interStack,
            fontSize: 19,
            fontWeight: 500,
            fontVariantNumeric: "tabular-nums",
            color: rgba(SELECT_WHITE, 0.5),
            opacity: edge * Math.min(1, Math.max(0, (near - 16) / 20)),
          }}
        >
          {Number(u.toFixed(4))}
        </div>,
      );
    }
  }
  return (
    <div
      style={{
        position: "absolute",
        left: 540 - W / 2,
        top: GROUP.rulerY,
        width: W,
        height: GROUP.rulerH,
        opacity,
      }}
    >
      <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
        {marks}
      </div>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: 1,
          background: `linear-gradient(90deg, transparent, ${rgba(SELECT_WHITE, 0.22)} 20%, ${rgba(SELECT_WHITE, 0.22)} 80%, transparent)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: W / 2 - 1.5,
          bottom: -5,
          width: 3,
          height: 42,
          borderRadius: 2,
          background: accent,
          boxShadow: `0 0 ${8 + heat * 14}px ${rgba(accent, 0.35 + heat * 0.4)}`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: W / 2 - 7,
          bottom: 37,
          borderLeft: "7px solid transparent",
          borderRight: "7px solid transparent",
          borderTop: `9px solid ${accent}`,
        }}
      />
    </div>
  );
}
