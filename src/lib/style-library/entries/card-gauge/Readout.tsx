import { lerp } from "../../runtime/easing";
import { interStack } from "../../shared/ink";
import { LABEL_TOP, READOUT_TOP } from "./gauge-geometry";
import type { GaugeState } from "./gauge-motion";
import { formatValue, type Reading } from "./reading";

/**
 * The number under the dial and the label under it. The number counts up dim
 * while the needle works, then locks bright with a small overshoot on the
 * frame the needle lands.
 */
export function Readout({
  state,
  reading,
  suffix,
  label,
}: {
  state: GaugeState;
  reading: Reading;
  suffix: string;
  label: string;
}) {
  const shown = formatValue(reading.value * state.count, reading.decimals);
  const size = shown.length + suffix.length > 7 ? 76 : 96;
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: READOUT_TOP,
          textAlign: "center",
          whiteSpace: "nowrap",
          lineHeight: 1,
          opacity: state.on * lerp(0.5, 1, Math.min(1, state.pop)),
          transform: `scale(${lerp(0.86, 1, state.pop).toFixed(4)})`,
          fontFamily: interStack,
        }}
      >
        <span
          style={{
            fontSize: size,
            fontWeight: 800,
            letterSpacing: "-0.04em",
            color: "#F3F4F7",
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {shown}
        </span>
        {suffix ? (
          <span
            style={{
              fontSize: size * 0.46,
              fontWeight: 700,
              color: "rgba(255,255,255,0.55)",
              marginLeft: 6,
            }}
          >
            {suffix}
          </span>
        ) : null}
      </div>
      {label ? (
        <div
          style={{
            position: "absolute",
            left: 30,
            right: 30,
            top: LABEL_TOP,
            textAlign: "center",
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
            opacity: state.labelIn,
            transform: `translateY(${lerp(6, 0, state.labelIn).toFixed(2)}px)`,
            fontFamily: interStack,
            fontSize: 34,
            fontWeight: 600,
            letterSpacing: "0.04em",
            textTransform: "uppercase",
            color: "rgba(255,255,255,0.6)",
          }}
        >
          {label}
        </div>
      ) : null}
    </>
  );
}
