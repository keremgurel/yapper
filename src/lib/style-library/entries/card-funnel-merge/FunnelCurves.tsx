"use client";

import { useId } from "react";
import { rgba } from "../../shared/rgba";
import { MERGE, PANEL, type SourcePath } from "./funnel-geometry";
import { curveDraw, packetPhase } from "./funnel-motion";

const TAIL = 9;
const TAIL_GAP = 0.0055;
const HEAD_R = 9.5;
const TAIL_R = 8.3;

/**
 * The thin curves from each source into the merge point, drawn on one after
 * another and erased back from their start, with an accent packet and its
 * comet tail gliding down each one.
 */
export function FunnelCurves({
  paths,
  time,
  erase,
  accent,
}: {
  paths: SourcePath[];
  time: number;
  erase: number;
  accent: string;
}) {
  const id = useId().replace(/:/g, "");
  return (
    <svg
      width={PANEL.width}
      height={PANEL.height}
      viewBox={`0 0 ${PANEL.width} ${PANEL.height}`}
      style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}
    >
      <defs>
        <linearGradient
          id={`${id}s`}
          gradientUnits="userSpaceOnUse"
          x1={0}
          y1={0}
          x2={0}
          y2={MERGE.y}
        >
          <stop offset="0" stopColor="rgba(255,255,255,0.18)" />
          <stop offset="0.45" stopColor="rgba(255,255,255,0.42)" />
          <stop offset="1" stopColor="rgba(255,255,255,0.85)" />
        </linearGradient>
      </defs>
      {paths.map((p, i) => {
        const { draw, opacity } = curveDraw(time, i, erase);
        const offset = erase > 0 ? -erase * p.len : p.len * (1 - draw);
        return (
          <path
            key={`c${i}`}
            d={p.d}
            fill="none"
            stroke={`url(#${id}s)`}
            strokeWidth={3}
            strokeLinecap="round"
            strokeDasharray={p.len.toFixed(1)}
            strokeDashoffset={offset.toFixed(1)}
            opacity={opacity.toFixed(3)}
          />
        );
      })}
      {paths.map((p, i) => {
        const { phase, opacity } = packetPhase(time, i);
        if (opacity <= 0.01) return null;
        const at = (share: number) =>
          p.pointAt(p.len * (p.f0 + (1 - p.f0) * share));
        const head = at(phase);
        return (
          <g key={`p${i}`}>
            {Array.from({ length: TAIL }, (_, k) => TAIL - k).map((j) => {
              const share = phase - j * TAIL_GAP;
              if (share < 0) return null;
              const q = at(share);
              const fall = 1 - j / (TAIL + 1);
              return (
                <circle
                  key={j}
                  cx={q.x.toFixed(2)}
                  cy={q.y.toFixed(2)}
                  r={(TAIL_R * fall).toFixed(2)}
                  fill={accent}
                  opacity={(opacity * 0.38 * fall).toFixed(3)}
                />
              );
            })}
            <circle
              cx={head.x.toFixed(2)}
              cy={head.y.toFixed(2)}
              r={HEAD_R + 5}
              fill={rgba(accent, 0.18 * opacity)}
            />
            <circle
              cx={head.x.toFixed(2)}
              cy={head.y.toFixed(2)}
              r={HEAD_R}
              fill={accent}
              opacity={opacity.toFixed(3)}
            />
          </g>
        );
      })}
    </svg>
  );
}
