import { lerp } from "../../runtime/easing";
import { rgba } from "../../shared/rgba";
import { LINK_R, linkedRings } from "./ring-geometry";
import type { RelaySlot } from "./relay-motion";

interface Props {
  f: number;
  slot: RelaySlot;
  tin: number;
  tout: number;
  cx: number;
  cy: number;
  color: string;
}

/** The second word's geometry: three rings that draw on in turn, then close in and lock. */
export function LinkedRings({ f, slot, tin, tout, cx, cy, color }: Props) {
  const { click, rings, rivets } = linkedRings(f, slot.outF);
  const scale = lerp(1.04, 1, tin) * lerp(1, 0.9, tout);
  const glow = `drop-shadow(0 0 8px ${rgba(color, 0.9)})`;
  return (
    <g
      opacity={Math.min(1, tin * 2) * (1 - tout)}
      transform={`translate(${cx} ${cy}) scale(${scale.toFixed(4)})`}
    >
      {rings.map((r, i) => (
        <g key={i}>
          <circle
            cx={r.x}
            cy={0}
            r={LINK_R}
            fill="none"
            stroke={rgba(color, 0.6 + 0.35 * click)}
            strokeWidth={3}
            pathLength={1}
            strokeDasharray="1"
            strokeDashoffset={1 - r.trim}
            transform={`rotate(-90 ${r.x} 0)`}
          />
          {r.tip > 0 ? (
            <circle
              cx={r.tipX}
              cy={r.tipY}
              r={7}
              fill="#FFFFFF"
              opacity={r.tip}
              style={{ filter: glow }}
            />
          ) : null}
        </g>
      ))}
      {rivets.map((p, i) =>
        p.on > 0 ? (
          <g
            key={i}
            transform={`translate(${p.x.toFixed(2)} ${p.y.toFixed(2)}) rotate(45) scale(${p.on.toFixed(4)})`}
            opacity={Math.min(1, p.on)}
          >
            <rect
              x={-7}
              y={-7}
              width={14}
              height={14}
              fill="#FFFFFF"
              style={{ filter: glow }}
            />
          </g>
        ) : null,
      )}
    </g>
  );
}
