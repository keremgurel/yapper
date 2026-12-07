import { HEAD, PH, PW } from "./plot-geometry";

/**
 * The write head (a scan line, a dashed level line to the right edge, a glow
 * that goes out when the flow stops, a dot), plus the landing ring that
 * spreads from the dot once the final value has landed.
 */
export function HeadMarks({
  headY,
  live,
  tone,
  glowId,
  cardColor,
  mark,
  ripple,
  lineColor,
}: {
  headY: number;
  live: number;
  tone: string;
  glowId: string;
  cardColor: string;
  mark: number;
  ripple: number;
  lineColor: string;
}) {
  return (
    <>
      <line
        x1={HEAD}
        x2={HEAD}
        y1={0}
        y2={PH}
        stroke={tone}
        strokeOpacity={0.45 * live + 0.12}
        strokeWidth={1.5}
      />
      <line
        x1={HEAD}
        x2={PW}
        y1={headY}
        y2={headY}
        stroke={tone}
        strokeOpacity={0.4}
        strokeWidth={1.5}
        strokeDasharray="4 6"
      />
      <circle
        cx={HEAD}
        cy={headY}
        r={36}
        fill={`url(#${glowId})`}
        opacity={0.6 * live}
      />
      {ripple > 0 && ripple < 1 ? (
        <circle
          cx={HEAD}
          cy={headY}
          r={10 + 34 * ripple}
          fill="none"
          stroke={lineColor}
          strokeOpacity={0.7 * (1 - ripple)}
          strokeWidth={2.5}
        />
      ) : null}
      <circle
        cx={HEAD}
        cy={headY}
        r={7 + 4 * Math.max(0, mark)}
        fill={mark > 0 ? lineColor : tone}
        stroke={cardColor}
        strokeWidth={3}
      />
    </>
  );
}

/** The spike's top: a dot and a dashed drop line to the floor, carried left with the flow. */
export function SpikeMark({
  x,
  y,
  tagIn,
  color,
  cardColor,
}: {
  x: number;
  y: number;
  tagIn: number;
  color: string;
  cardColor: string;
}) {
  return (
    <g opacity={Math.min(1, tagIn * 1.5)}>
      <line
        x1={x}
        x2={x}
        y1={y + 12}
        y2={PH}
        stroke={color}
        strokeOpacity={0.5}
        strokeWidth={1.5}
        strokeDasharray="3 5"
      />
      <circle
        cx={x}
        cy={y}
        r={7 * tagIn}
        fill={color}
        stroke={cardColor}
        strokeWidth={3}
      />
    </g>
  );
}
