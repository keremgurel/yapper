import { interStack } from "../../shared/ink";
import { polar, R, TICKS } from "./gauge-geometry";
import { formatTick } from "./reading";
import { lighter } from "./shade";

/**
 * The 31 ticks and the numbers under the major ones. Ticks the out swing has
 * passed light up, then fall back to resting brightness as `calm` reaches 1.
 */
export function DialTicks({
  max,
  sweptDeg,
  calm,
  on,
  zoneColor,
}: {
  max: number;
  sweptDeg: number;
  calm: number;
  on: number;
  zoneColor: string;
}) {
  const zoneText = lighter(zoneColor, 0.25);
  return (
    <>
      {TICKS.map((tick) => {
        const [x0, y0] = polar(tick.deg, R - 12);
        const [x1, y1] = polar(tick.deg, tick.major ? R - 36 : R - 24);
        const lit = sweptDeg >= tick.deg - 0.5 ? 1 - calm : 0;
        const base = tick.zone ? 0.55 : 0.24;
        const [lx, ly] = polar(tick.deg, R - 62);
        return (
          <g key={tick.deg}>
            <line
              x1={x0}
              y1={y0}
              x2={x1}
              y2={y1}
              stroke={tick.zone ? zoneColor : "#FFFFFF"}
              strokeOpacity={(base + (tick.zone ? 0.4 : 0.6) * lit) * on}
              strokeWidth={tick.major ? 3.5 : 2}
              strokeLinecap="round"
            />
            {tick.major ? (
              <text
                x={lx}
                y={ly}
                textAnchor="middle"
                dominantBaseline="central"
                fontFamily={interStack}
                fontSize={20}
                fontWeight={600}
                fill={tick.zone ? zoneText : "#FFFFFF"}
                fillOpacity={(tick.zone ? 0.75 : 0.42 + 0.4 * lit) * on}
                style={{ fontVariantNumeric: "tabular-nums" }}
              >
                {formatTick(tick.fraction * max)}
              </text>
            ) : null}
          </g>
        );
      })}
    </>
  );
}
