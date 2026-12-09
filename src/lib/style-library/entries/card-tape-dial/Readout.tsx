import { faintTextShadow, interStack } from "../../shared/ink";
import type { Shown } from "./tape-motion";

/** The value the tape landed on, big above the pointer, with its unit beside it. */
export function Readout({
  value,
  unit,
  shown,
  color,
  bottom,
}: {
  value: string;
  unit: string;
  shown: Shown;
  color: string;
  /** Distance from the tape's middle up to the readout's baseline area. */
  bottom: number;
}) {
  return (
    <div
      style={{
        position: "absolute",
        left: -540,
        width: 1080,
        bottom,
        display: "flex",
        justifyContent: "center",
        alignItems: "baseline",
        gap: 20,
        fontFamily: interStack,
        color,
        textShadow: faintTextShadow,
        opacity: shown.opacity,
        transform: `translateY(${shown.rise.toFixed(2)}px) scale(${shown.scale.toFixed(4)})`,
        transformOrigin: "50% 100%",
        filter:
          shown.blur > 0.05 ? `blur(${shown.blur.toFixed(2)}px)` : undefined,
      }}
    >
      <span
        style={{
          fontSize: 190,
          fontWeight: 800,
          letterSpacing: "-0.05em",
          lineHeight: 0.9,
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {value}
      </span>
      {unit ? (
        <span
          style={{ fontSize: 64, fontWeight: 600, letterSpacing: "-0.02em" }}
        >
          {unit}
        </span>
      ) : null}
    </div>
  );
}
