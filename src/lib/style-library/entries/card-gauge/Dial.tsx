import { useId } from "react";
import { DialTicks } from "./DialTicks";
import {
  arcPath,
  CARD_W,
  CX,
  CY,
  R,
  SWEEP_DEG,
  ZONE_FROM_DEG,
} from "./gauge-geometry";
import type { GaugeState } from "./gauge-motion";
import { Needle } from "./Needle";
import { darker, lighter } from "./shade";

/**
 * The drawn dial: a faint face and outer ring, the track with its top zone,
 * a lit arc that follows the needle, the ticks and the needle itself.
 */
export function Dial({
  state,
  max,
  needleColor,
  zoneColor,
}: {
  state: GaugeState;
  max: number;
  needleColor: string;
  zoneColor: string;
}) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const ids = {
    needle: `gn${id}`,
    hub: `gh${id}`,
    face: `gf${id}`,
    glow: `gg${id}`,
  };
  const { on, needleDeg } = state;
  return (
    <svg
      width={CARD_W}
      height={CY + R + 30}
      style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}
      aria-hidden
    >
      <defs>
        <linearGradient id={ids.needle} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={darker(needleColor, 0.3)} />
          <stop offset="0.55" stopColor={needleColor} />
          <stop offset="1" stopColor={lighter(needleColor, 0.45)} />
        </linearGradient>
        <radialGradient id={ids.hub} cx="0.38" cy="0.32" r="0.7">
          <stop offset="0" stopColor="#6B7080" />
          <stop offset="1" stopColor="#1C1D23" />
        </radialGradient>
        <radialGradient id={ids.face} cx="0.5" cy="0.42" r="0.6">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity={0.06} />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity={0.01} />
        </radialGradient>
        <filter id={ids.glow} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
      </defs>
      <circle
        cx={CX}
        cy={CY}
        r={R + 22}
        fill={`url(#${ids.face})`}
        stroke="#FFFFFF"
        strokeOpacity={0.08 * on}
        strokeWidth={1}
        opacity={on}
      />
      <path
        d={arcPath(0, SWEEP_DEG, R)}
        fill="none"
        stroke="#FFFFFF"
        strokeOpacity={0.08}
        strokeWidth={10}
        strokeLinecap="round"
      />
      <path
        d={arcPath(ZONE_FROM_DEG, SWEEP_DEG, R)}
        fill="none"
        stroke={zoneColor}
        strokeOpacity={0.5 * on}
        strokeWidth={10}
        strokeLinecap="round"
      />
      {needleDeg > 0.5 ? (
        <>
          <path
            d={arcPath(0, needleDeg, R)}
            fill="none"
            stroke={needleColor}
            strokeOpacity={0.45}
            strokeWidth={12}
            strokeLinecap="round"
            filter={`url(#${ids.glow})`}
          />
          <path
            d={arcPath(0, needleDeg, R)}
            fill="none"
            stroke={needleColor}
            strokeWidth={10}
            strokeLinecap="round"
          />
        </>
      ) : null}
      <DialTicks
        max={max}
        sweptDeg={state.sweptDeg}
        calm={state.calm}
        on={on}
        zoneColor={zoneColor}
      />
      <Needle
        deg={needleDeg}
        speed={state.needleSpeed}
        color={needleColor}
        gradientId={ids.needle}
        hubId={ids.hub}
        glowId={ids.glow}
      />
    </svg>
  );
}
