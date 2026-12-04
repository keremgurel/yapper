import { CX, CY, R } from "./gauge-geometry";

const TAIL = 40;

/** One tapered needle drawn pointing at dial angle `deg`. */
function NeedleShape({
  deg,
  fill,
  opacity = 1,
}: {
  deg: number;
  fill: string;
  opacity?: number;
}) {
  const len = R - 15;
  return (
    <g
      transform={`rotate(${(135 + deg).toFixed(3)} ${CX} ${CY})`}
      opacity={opacity}
    >
      <path
        d={`M ${CX - TAIL} ${CY - 6} L ${CX + len} ${CY - 2} Q ${CX + len + 4} ${CY} ${CX + len} ${CY + 2} L ${CX - TAIL} ${CY + 6} Z`}
        fill={fill}
      />
    </g>
  );
}

/**
 * The needle with its glow, a four-step trail while it moves faster than
 * 4 degrees a frame, and a metal hub with a coloured cap.
 */
export function Needle({
  deg,
  speed,
  color,
  gradientId,
  hubId,
  glowId,
}: {
  deg: number;
  speed: number;
  color: string;
  gradientId: string;
  hubId: string;
  glowId: string;
}) {
  const fill = `url(#${gradientId})`;
  return (
    <>
      {Math.abs(speed) > 4
        ? [1, 2, 3, 4].map((g) => (
            <NeedleShape
              key={g}
              deg={deg - (speed * g) / 4}
              fill={fill}
              opacity={0.16 * (1 - g / 5)}
            />
          ))
        : null}
      <g filter={`url(#${glowId})`} opacity={0.55}>
        <NeedleShape deg={deg} fill={fill} />
      </g>
      <NeedleShape deg={deg} fill={fill} />
      <circle
        cx={CX}
        cy={CY}
        r={23}
        fill={`url(#${hubId})`}
        stroke="#FFFFFF"
        strokeOpacity={0.12}
        strokeWidth={1}
      />
      <circle cx={CX} cy={CY} r={7} fill={color} />
    </>
  );
}
