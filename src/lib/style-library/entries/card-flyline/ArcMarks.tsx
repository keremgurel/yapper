import { arcControlPoints, arcPoints } from "./arc-geometry";
import type { FlylineState } from "./flyline-motion";
import { endDotFill } from "./tint";

/**
 * The marks around the line: the start dot that lights as it leaves, the
 * bright head with its halo while it flies, the dot it leaves where it lands,
 * and one ring spreading out from the landing point.
 */
export function ArcMarks({
  state,
  glowColor,
  rimColor,
  haloId,
}: {
  state: FlylineState;
  glowColor: string;
  rimColor: string;
  haloId: string;
}) {
  const [start, , , end] = arcControlPoints();
  const head = arcPoints(state.grow).at(-1) ?? start;
  const ring = state.ring;
  return (
    <g>
      <circle
        cx={start.x}
        cy={start.y}
        r={11 * state.anchor}
        fill={endDotFill(glowColor)}
      />
      <circle cx={start.x} cy={start.y} r={5.5 * state.anchor} fill="#FFFFFF" />
      {state.growing ? (
        <g>
          <circle cx={head.x} cy={head.y} r={46} fill={`url(#${haloId})`} />
          <circle cx={head.x} cy={head.y} r={8} fill="#FFFFFF" />
        </g>
      ) : null}
      {state.landed ? (
        <g>
          <circle cx={end.x} cy={end.y} r={13} fill={endDotFill(glowColor)} />
          <circle cx={end.x} cy={end.y} r={6} fill="#FFFFFF" />
        </g>
      ) : null}
      {state.landed && ring < 1 ? (
        <circle
          cx={end.x}
          cy={end.y}
          r={14 + 96 * ring}
          fill="none"
          stroke={rimColor}
          strokeWidth={3 * (1 - ring) + 0.6}
          strokeOpacity={0.8 * (1 - ring)}
        />
      ) : null}
    </g>
  );
}
