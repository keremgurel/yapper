import { arcPoints, ARC_STEPS, type Point } from "./arc-geometry";
import { segmentOpacity, type FlylineState } from "./flyline-motion";

const CORE = "#F6F6FF";
const toPolyline = (points: Point[]) =>
  points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");

/**
 * The line itself: a faint dark underlay so it holds on a bright take, two
 * glow layers, and a white core cut into butt-ended segments that are dim at
 * the tail and bright at the head. Butt ends keep the fading tail from
 * stacking into a string of beads where round caps overlap.
 */
export function ArcLine({
  state,
  glowColor,
  softColor,
}: {
  state: FlylineState;
  glowColor: string;
  softColor: string;
}) {
  const points = arcPoints(state.grow);
  const line = toPolyline(points);
  const round = { strokeLinecap: "round", strokeLinejoin: "round" } as const;
  return (
    <g>
      <polyline
        points={line}
        fill="none"
        stroke="#000000"
        strokeWidth={10}
        strokeOpacity={0.22}
        {...round}
      />
      <polyline
        points={line}
        fill="none"
        stroke={glowColor}
        strokeWidth={22}
        strokeOpacity={0.12 + 0.05 * state.settle}
        {...round}
      />
      <polyline
        points={line}
        fill="none"
        stroke={softColor}
        strokeWidth={8}
        strokeOpacity={0.3}
        {...round}
      />
      {points.slice(0, -1).map((p, i) => {
        const next = points[i + 1];
        const fromTail =
          Math.min(i / ARC_STEPS, state.grow) / Math.max(state.grow, 0.001);
        return (
          <line
            key={i}
            x1={p.x}
            y1={p.y}
            x2={next.x}
            y2={next.y}
            stroke={CORE}
            strokeWidth={4.5}
            strokeLinecap="butt"
            strokeOpacity={segmentOpacity(fromTail, state.settle)}
          />
        );
      })}
      {state.growing ? (
        <polyline
          points={toPolyline(points.slice(-9))}
          fill="none"
          stroke="#FFFFFF"
          strokeWidth={7}
          strokeOpacity={0.55}
          {...round}
        />
      ) : null}
    </g>
  );
}
