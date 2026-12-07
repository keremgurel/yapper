import { PH, PW } from "./plot-geometry";

const COLS = 12;
const ROWS = 6;

/**
 * The scope's graticule: major lines, a ruler of small ticks across the
 * middle, opening out from the centre as `on` goes to 1. The top line lights
 * in the spike colour while the line has broken through it.
 */
export function Graticule({
  on,
  broken,
  color,
  spikeColor,
}: {
  on: number;
  broken: number;
  color: string;
  spikeColor: string;
}) {
  const rowReach = (PW / 2) * on;
  const colReach = (PH / 2) * on;
  return (
    <g opacity={on}>
      {Array.from({ length: COLS + 1 }, (_, i) => {
        const x = (i / COLS) * PW;
        return (
          <line
            key={`c${i}`}
            x1={x}
            x2={x}
            y1={PH / 2 - colReach}
            y2={PH / 2 + colReach}
            stroke={color}
            strokeOpacity={i === 0 || i === COLS ? 0.2 : 0.09}
            strokeWidth={1}
          />
        );
      })}
      {Array.from({ length: ROWS + 1 }, (_, i) => {
        const y = (i / ROWS) * PH;
        const top = i === 0;
        return (
          <line
            key={`r${i}`}
            x1={PW / 2 - rowReach}
            x2={PW / 2 + rowReach}
            y1={y}
            y2={y}
            stroke={top && broken > 0 ? spikeColor : color}
            strokeOpacity={
              (i === 0 || i === ROWS ? 0.2 : 0.09) + (top ? 0.7 * broken : 0)
            }
            strokeWidth={top ? 1 + 2 * broken : 1}
          />
        );
      })}
      {Array.from({ length: COLS * 5 + 1 }, (_, i) => {
        const x = (i / (COLS * 5)) * PW;
        const half = i % 5 ? 3 : 7;
        return (
          <line
            key={`t${i}`}
            x1={x}
            x2={x}
            y1={PH / 2 - half}
            y2={PH / 2 + half}
            stroke={color}
            strokeOpacity={0.24}
            strokeWidth={1}
          />
        );
      })}
    </g>
  );
}
