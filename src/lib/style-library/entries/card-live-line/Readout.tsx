import { lerp } from "../../runtime/easing";
import { interStack } from "../../shared/ink";
import { rgba } from "../../shared/rgba";
import { mixHex } from "./tint";

/**
 * The big number. It reads the line live, swells and warms while the spike
 * passes, then locks to the final value as written with a small pop.
 */
export function Readout({
  live,
  final,
  tail,
  hot,
  scale,
  lock,
  spikeColor,
}: {
  live: string;
  final: string;
  tail: string;
  hot: number;
  scale: number;
  lock: number;
  spikeColor: string;
}) {
  const locked = lock > 0.02;
  const text = locked ? final : live;
  const size = text.length > 9 ? 92 : 112;
  return (
    <div
      style={{
        display: "flex",
        alignItems: "baseline",
        gap: 16,
        whiteSpace: "nowrap",
        lineHeight: 1,
        fontFamily: interStack,
        transformOrigin: "left bottom",
        transform: `scale(${(scale * (locked ? lerp(0.94, 1, lock) : 1)).toFixed(4)})`,
      }}
    >
      <span
        style={{
          fontSize: size,
          fontWeight: 800,
          letterSpacing: "-0.04em",
          fontVariantNumeric: "tabular-nums",
          color: mixHex("#F3F5F8", spikeColor, hot),
          textShadow:
            hot > 0.02 ? `0 0 40px ${rgba(spikeColor, 0.35 * hot)}` : undefined,
        }}
      >
        {text}
      </span>
      {tail ? (
        <span
          style={{
            fontSize: 40,
            fontWeight: 600,
            color: mixHex("#9AA3B2", spikeColor, hot),
          }}
        >
          {tail}
        </span>
      ) : null}
    </div>
  );
}
