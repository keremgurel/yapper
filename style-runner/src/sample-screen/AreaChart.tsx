import { chartPoints, smoothPath } from "./chart-path";

const ACCENT = "#8C9BFF";

/**
 * The month's line, drawn in from the left with a glow and a fading area
 * under it, and a dot that rings once when the line reaches the end.
 */
export const AreaChart: React.FC<{
  w: number;
  h: number;
  draw: number;
  ring: number;
}> = ({ w, h, draw, ring }) => {
  const points = chartPoints(w, h);
  const line = smoothPath(points);
  const end = points[points.length - 1];
  return (
    <svg width={w} height={h + 20} style={{ overflow: "visible" }}>
      <defs>
        <linearGradient id="sample-area" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={ACCENT} stopOpacity="0.4" />
          <stop offset="1" stopColor={ACCENT} stopOpacity="0.03" />
        </linearGradient>
        <clipPath id="sample-reveal">
          <rect x={-20} y={-40} width={(w + 40) * draw} height={h + 80} />
        </clipPath>
        <filter id="sample-glow" x="-10%" y="-50%" width="120%" height="200%">
          <feGaussianBlur stdDeviation="8" />
        </filter>
      </defs>
      {[0.25, 0.5, 0.75].map((k) => (
        <line
          key={k}
          x1={0}
          x2={w}
          y1={h * k}
          y2={h * k}
          stroke="rgba(255,255,255,0.06)"
          strokeWidth={2}
        />
      ))}
      <g clipPath="url(#sample-reveal)">
        <path d={`${line} L${w},${h} L0,${h} Z`} fill="url(#sample-area)" />
        <path
          d={line}
          fill="none"
          stroke={ACCENT}
          strokeWidth={10}
          opacity={0.6}
          filter="url(#sample-glow)"
        />
        <path
          d={line}
          fill="none"
          stroke={ACCENT}
          strokeWidth={6}
          strokeLinecap="round"
        />
      </g>
      {draw >= 1 ? (
        <>
          <circle
            cx={end.x}
            cy={end.y}
            r={14 + 46 * ring}
            fill="none"
            stroke={ACCENT}
            strokeWidth={3}
            opacity={ring > 0 && ring < 1 ? 1 - ring : 0}
          />
          <circle cx={end.x} cy={end.y} r={12} fill="#FFFFFF" />
          <circle cx={end.x} cy={end.y} r={6} fill={ACCENT} />
        </>
      ) : null}
    </svg>
  );
};
