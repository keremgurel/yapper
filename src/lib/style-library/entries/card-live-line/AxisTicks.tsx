import { interStack } from "../../shared/ink";
import { yOf } from "./plot-geometry";
import { formatShort } from "./value-text";

const THIRDS = [1, 2 / 3, 1 / 3];

function TickSet({
  top,
  range,
  opacity,
  prefix,
}: {
  top: number;
  range: number;
  opacity: number;
  prefix: string;
}) {
  if (opacity <= 0.01) return null;
  return (
    <>
      {THIRDS.map((share) => {
        const value = top * share;
        return (
          <div
            key={share}
            style={{
              position: "absolute",
              left: 12,
              top: yOf(value, range) + 6,
              fontFamily: interStack,
              fontSize: 22,
              fontWeight: 600,
              color: "rgba(255,255,255,0.42)",
              textShadow: "0 1px 6px rgba(0,0,0,0.7)",
              opacity,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {formatShort(value, prefix)}
          </div>
        );
      })}
    </>
  );
}

/**
 * The axis numbers at the graticule's thirds. On a rescale the old numbers
 * ride down with the squashed line and fade, and the new ones slide in from
 * above into place.
 */
export function AxisTicks({
  rangeStart,
  rangeEnd,
  range,
  rescale,
  on,
  prefix,
}: {
  rangeStart: number;
  rangeEnd: number;
  range: number;
  rescale: number;
  on: number;
  prefix: string;
}) {
  return (
    <>
      <TickSet
        top={rangeStart}
        range={range}
        opacity={on * (1 - rescale)}
        prefix={prefix}
      />
      {rangeEnd !== rangeStart ? (
        <TickSet
          top={rangeEnd}
          range={range}
          opacity={on * rescale}
          prefix={prefix}
        />
      ) : null}
    </>
  );
}
