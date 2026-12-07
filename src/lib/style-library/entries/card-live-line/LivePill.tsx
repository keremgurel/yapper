import { interStack } from "../../shared/ink";
import { rgba } from "../../shared/rgba";

/** A small status pill: a pulsing dot and Live while the line flows, a still dot and Final once it lands. */
export function LivePill({
  live,
  pulse,
  color,
}: {
  live: number;
  pulse: number;
  color: string;
}) {
  const on = live > 0.5;
  const tone = on ? color : "#FFFFFF";
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 10,
        height: 44,
        padding: "0 18px 0 14px",
        borderRadius: 22,
        background: rgba(tone, on ? 0.12 : 0.06),
        border: `1px solid ${rgba(tone, on ? 0.35 : 0.14)}`,
        fontFamily: interStack,
        fontSize: 22,
        fontWeight: 700,
        letterSpacing: "0.06em",
        textTransform: "uppercase",
        color: on ? color : "rgba(255,255,255,0.6)",
      }}
    >
      <span
        style={{
          width: 11,
          height: 11,
          borderRadius: 6,
          background: on ? color : "rgba(255,255,255,0.6)",
          boxShadow: on
            ? `0 0 0 ${(3 + 5 * pulse).toFixed(1)}px ${rgba(color, 0.25 * (1 - pulse))}`
            : "none",
        }}
      />
      {on ? "Live" : "Final"}
    </div>
  );
}
