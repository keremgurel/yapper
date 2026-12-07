import { rgba } from "../../shared/rgba";
import { FLOOR_PX, RADIUS } from "./layout";

const TICKS = 96;
const OUTER = RADIUS * 1.08;

/**
 * A ring of ticks lying flat under the cards and turning with them, so the
 * ring reads as standing on something. Every twelfth tick takes the
 * highlight colour.
 */
export function FloorDial({
  spinDeg,
  highlightColor,
}: {
  spinDeg: number;
  highlightColor: string;
}) {
  const size = RADIUS * 2.4;
  return (
    <svg
      width={size}
      height={size}
      viewBox={`${-size / 2} ${-size / 2} ${size} ${size}`}
      style={{
        position: "absolute",
        left: -size / 2,
        top: FLOOR_PX - size / 2,
        transform: `rotateX(90deg) rotateZ(${spinDeg.toFixed(3)}deg)`,
        overflow: "visible",
      }}
      aria-hidden
    >
      <circle
        r={OUTER}
        fill="none"
        stroke="rgba(255,255,255,0.22)"
        strokeWidth={3}
      />
      {Array.from({ length: TICKS }, (_, t) => {
        const a = (t / TICKS) * Math.PI * 2;
        const major = t % 12 === 0;
        const inner = RADIUS * (major ? 1.0 : 1.04);
        return (
          <line
            key={t}
            x1={inner * Math.cos(a)}
            y1={inner * Math.sin(a)}
            x2={OUTER * Math.cos(a)}
            y2={OUTER * Math.sin(a)}
            stroke={
              major ? rgba(highlightColor, 0.85) : "rgba(255,255,255,0.26)"
            }
            strokeWidth={major ? 5 : 3}
          />
        );
      })}
    </svg>
  );
}
