import { lerp } from "../../runtime/easing";
import { interStack } from "../../shared/ink";
import { rgba } from "../../shared/rgba";
import { Dial } from "./Dial";
import { CARD_H, CARD_W } from "./gauge-geometry";
import type { GaugeState } from "./gauge-motion";
import type { Reading } from "./reading";
import { Readout } from "./Readout";
import { StatusLight } from "./StatusLight";

const SHEEN =
  "linear-gradient(180deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.01) 100%)";

/** The dark glass card with the dial, the readout and the status light, rising 18 px as it appears. */
export function GaugeCard({
  state,
  reading,
  suffix,
  label,
  dialColor,
  needleColor,
  zoneColor,
  left,
  top,
}: {
  state: GaugeState;
  reading: Reading;
  suffix: string;
  label: string;
  dialColor: string;
  needleColor: string;
  zoneColor: string;
  left: number;
  top: number;
}) {
  return (
    <div
      style={{
        position: "absolute",
        left,
        top,
        width: CARD_W,
        height: CARD_H,
        boxSizing: "border-box",
        borderRadius: 34,
        background: `${SHEEN}, ${rgba(dialColor, 0.86)}`,
        border: "1px solid rgba(255,255,255,0.1)",
        boxShadow:
          "0 30px 70px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.08)",
        opacity: state.enter,
        transform: `translateY(${lerp(18, 0, state.enter).toFixed(2)}px)`,
        fontFamily: interStack,
      }}
    >
      <Dial
        state={state}
        max={reading.max}
        needleColor={needleColor}
        zoneColor={zoneColor}
      />
      <Readout state={state} reading={reading} suffix={suffix} label={label} />
      <StatusLight state={state} testingColor={needleColor} />
    </div>
  );
}
