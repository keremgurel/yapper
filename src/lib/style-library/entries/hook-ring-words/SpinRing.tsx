import { rgba } from "../../shared/rgba";
import { SPIN_R, TICK_MARKS, cometSegments, spinRing } from "./ring-geometry";

interface Props {
  f: number;
  fade: number;
  cx: number;
  cy: number;
  color: string;
}

/** The first word's geometry: a dashed ring braking from a spin, a counter-turning tick ring and a comet. */
export function SpinRing({ f, fade, cx, cy, color }: Props) {
  const ring = spinRing(f);
  return (
    <g
      opacity={fade * ring.opacity}
      transform={`translate(${cx} ${cy}) scale(${ring.scale.toFixed(4)})`}
    >
      <circle
        r={SPIN_R}
        fill="none"
        stroke={rgba(color, 0.8)}
        strokeWidth={3}
        strokeDasharray="8 10"
        transform={`rotate(${ring.spin.toFixed(2)})`}
      />
      <g transform={`rotate(${ring.tickSpin.toFixed(2)})`}>
        {TICK_MARKS.map((t, k) => (
          <line
            key={k}
            x1={t.x1}
            y1={t.y1}
            x2={t.x2}
            y2={t.y2}
            stroke={rgba(color, t.long ? 0.8 : 0.35)}
            strokeWidth={t.long ? 3 : 2}
          />
        ))}
      </g>
      <circle
        r={SPIN_R - 32}
        fill="none"
        stroke={rgba(color, 0.16)}
        strokeWidth={2}
      />
      <g
        opacity={ring.grow}
        style={{ filter: `drop-shadow(0 0 8px ${rgba(color, 0.8)})` }}
      >
        {cometSegments(ring.head).map((c, k) => (
          <path
            key={k}
            d={c.d}
            fill="none"
            stroke={k < 3 ? "#FFFFFF" : color}
            strokeOpacity={c.opacity}
            strokeWidth={c.width}
            strokeLinecap="round"
          />
        ))}
      </g>
    </g>
  );
}
