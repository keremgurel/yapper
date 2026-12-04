import type { GaugeState } from "./gauge-motion";

const READY = "#34D399";

/** The recipe's self-test light without its words: pulsing in the needle colour while testing, green once ready. */
export function StatusLight({
  state,
  testingColor,
}: {
  state: GaugeState;
  testingColor: string;
}) {
  const ready = state.ready > 0.5;
  return (
    <div
      style={{
        position: "absolute",
        right: 30,
        top: 30,
        width: 14,
        height: 14,
        borderRadius: 7,
        background: ready ? READY : testingColor,
        opacity: state.on * (ready ? 1 : 0.45 + 0.55 * state.pulse),
        boxShadow: `0 0 12px ${ready ? READY : testingColor}`,
      }}
    />
  );
}
