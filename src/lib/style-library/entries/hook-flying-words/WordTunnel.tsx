"use client";

import { useMemo } from "react";
import { clamp01 } from "../../runtime/easing";
import { useStyleClock } from "../../runtime/style-runtime";
import { interStack } from "../../shared/ink";
import { rgba } from "../../shared/rgba";
import { lifeOpacity, passProgress, project, tunnelWords } from "./tunnel";

const SHADES = ["#F2F5FF", "#C3CBE2", "#8A95B5"];
const RINGS = 8;
/** The tunnel turns this far each way, once per two passes. */
const ROLL_RAD = (2.5 * Math.PI) / 180;
/** Words inside this ellipse around the hook dim to a fifth, so the hook stays readable. */
const QUIET_RX = 470;
const QUIET_RY = 190;
const QUIET_OPACITY = 0.2;

interface Props {
  keywords: string;
  accent: string;
  passS: number;
  cx: number;
  cy: number;
}

/** Words born far away that fly past the camera, with rings for the tunnel walls. */
export function WordTunnel({ keywords, accent, passS, cx, cy }: Props) {
  const { time, fps } = useStyleClock();
  const words = useMemo(() => tunnelWords(keywords), [keywords]);
  const roll = ROLL_RAD * Math.sin((time / (passS * 2)) * Math.PI * 2);
  /** How far `u` moves in one frame, for the motion trail. */
  const step = 1 / (passS * fps);

  return (
    <>
      <svg
        width={1080}
        height={1920}
        style={{ position: "absolute", inset: 0 }}
        aria-hidden
      >
        {Array.from({ length: RINGS }, (_, k) => {
          const u = passProgress(time, passS, k / RINGS);
          const p = project(0, 0, u, roll, cx, cy, false);
          const opacity =
            Math.min(1, u / 0.3) * (1 - clamp01((u - 0.55) / 0.3));
          if (opacity <= 0.01) return null;
          const rx = 640 * p.scale;
          return (
            <ellipse
              key={k}
              cx={cx}
              cy={cy}
              rx={rx}
              ry={rx * 1.8}
              fill="none"
              stroke={accent}
              strokeOpacity={opacity * 0.16}
              strokeWidth={1 + p.scale * 0.8}
              transform={`rotate(${(roll * 180) / Math.PI} ${cx} ${cy})`}
            />
          );
        })}
      </svg>
      {words.map((word, i) => {
        const u = passProgress(time, passS, word.phase);
        const life = lifeOpacity(u);
        if (life <= 0.01) return null;
        const here = project(word.x, word.y, u, roll, cx, cy);
        const before = project(
          word.x,
          word.y,
          Math.max(0, u - step),
          roll,
          cx,
          cy,
        );
        const inQuiet =
          ((here.x - cx) / QUIET_RX) ** 2 + ((here.y - cy) / QUIET_RY) ** 2 < 1;
        const fog = Math.max(0, (0.22 - u) / 0.22) * 6;
        const close = Math.max(0, u - 0.86) * 30;
        const color = word.accent ? accent : SHADES[word.shade];
        const vx = here.x - before.x;
        const vy = here.y - before.y;
        const trail = Array.from({ length: 6 }, (_, k) => {
          const back = (k + 1) * 0.45;
          return `${(-vx * back).toFixed(1)}px ${(-vy * back).toFixed(1)}px 0 ${rgba(color, 0.22 * (1 - k / 6))}`;
        });
        const glow = word.accent ? [`0 0 24px ${rgba(accent, 0.55)}`] : [];
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: here.x,
              top: here.y,
              transform: `translate(-50%, -50%) scale(${here.scale.toFixed(4)})`,
              whiteSpace: "nowrap",
              fontFamily: interStack,
              fontWeight: 700,
              fontSize: word.size,
              letterSpacing: "-0.02em",
              color,
              opacity: life * (inQuiet ? QUIET_OPACITY : 1),
              filter:
                fog + close > 0.05
                  ? `blur(${(fog + close).toFixed(2)}px)`
                  : undefined,
              textShadow:
                [...glow, ...(u > 0.5 ? trail : [])].join(", ") || undefined,
            }}
          >
            {word.text}
          </div>
        );
      })}
    </>
  );
}
