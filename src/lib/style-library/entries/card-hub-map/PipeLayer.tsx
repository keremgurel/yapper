"use client";

import { useId } from "react";
import { PANEL, pointAlong, type PipeGeometry } from "./hub-geometry";
import { FLOW_PERIOD_PX, type HubFrame } from "./hub-motion";
import { RAINBOW } from "./palette";

/**
 * The five neon pipes: a glowing coloured body with a white-hot core, a spark
 * at the tip while they grow, then comet pulses that keep flowing from each
 * app into the hub. Gradients and filters are in user space, since a
 * straight pipe has a zero-width box and would otherwise vanish.
 */
export function PipeLayer({
  pipes,
  motion,
  pulses,
  accent,
}: {
  pipes: PipeGeometry[];
  motion: HubFrame;
  pulses: number[];
  /** One colour for every pipe, or null for the rainbow. */
  accent: string | null;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  if (motion.grow <= 0) return null;
  const area = {
    filterUnits: "userSpaceOnUse" as const,
    x: 0,
    y: 0,
    width: PANEL.width,
    height: PANEL.height,
  };
  return (
    <svg
      width={PANEL.width}
      height={PANEL.height}
      style={{
        position: "absolute",
        inset: 0,
        opacity: motion.mapIn,
        overflow: "visible",
      }}
    >
      <defs>
        {pipes.map((p, i) => {
          const [x1, y1] = p.samples[0];
          const [x2, y2] = p.samples[p.samples.length - 1];
          return (
            <linearGradient
              key={i}
              id={`pipe-${uid}-${i}`}
              gradientUnits="userSpaceOnUse"
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
            >
              {(accent ? [accent, accent] : RAINBOW).map((c, s, all) => (
                <stop key={s} offset={s / (all.length - 1)} stopColor={c} />
              ))}
            </linearGradient>
          );
        })}
        <filter id={`glow-${uid}`} {...area}>
          <feGaussianBlur stdDeviation="9" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id={`soft-${uid}`} {...area}>
          <feGaussianBlur stdDeviation="3.5" />
        </filter>
      </defs>
      {pipes.map((p, i) => {
        const shown = p.length * motion.grow;
        const dash = `${shown} ${p.length + 60}`;
        const offset = -(motion.flowPx + i * 37);
        const head = pointAlong(p, shown);
        const line = { d: p.d, fill: "none", strokeLinecap: "round" as const };
        return (
          <g key={i}>
            <g filter={`url(#glow-${uid})`}>
              <path
                {...line}
                stroke={`url(#pipe-${uid}-${i})`}
                strokeWidth={12}
                strokeDasharray={dash}
                opacity={0.9 * pulses[i]}
              />
            </g>
            <path
              {...line}
              stroke="rgba(255,250,255,0.92)"
              strokeWidth={3}
              strokeDasharray={dash}
              opacity={0.8 * pulses[i]}
            />
            {motion.grow < 1 ? (
              <>
                <circle
                  cx={head[0]}
                  cy={head[1]}
                  r={16}
                  fill="rgba(255,240,255,0.5)"
                  filter={`url(#soft-${uid})`}
                />
                <circle cx={head[0]} cy={head[1]} r={5.5} fill="#FFFFFF" />
              </>
            ) : null}
            {motion.grow >= 1 && motion.flowIn > 0 ? (
              <>
                <path
                  {...line}
                  stroke="rgba(255,255,255,0.7)"
                  strokeWidth={8}
                  strokeDasharray={`26 ${FLOW_PERIOD_PX - 26}`}
                  strokeDashoffset={offset}
                  opacity={0.38 * motion.flowIn}
                  filter={`url(#soft-${uid})`}
                />
                <path
                  {...line}
                  stroke="#FFFFFF"
                  strokeWidth={6}
                  strokeDasharray={`7 ${FLOW_PERIOD_PX - 7}`}
                  strokeDashoffset={offset - 19}
                  opacity={0.95 * motion.flowIn}
                />
              </>
            ) : null}
          </g>
        );
      })}
    </svg>
  );
}
