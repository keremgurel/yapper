import { interStack } from "../../shared/ink";
import { rgba } from "../../shared/rgba";

const SIZE = 34;
const LINE = 42;

/** A small step count that rolls one digit on each beat, on the same clock as everything else. */
export function BeatCounter({
  step,
  total,
  left,
  color,
  opacity,
}: {
  step: number;
  total: number;
  left: number;
  color: string;
  opacity: number;
}) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    <div
      style={{
        position: "absolute",
        left,
        top: 150,
        display: "flex",
        alignItems: "center",
        gap: 14,
        opacity,
        fontFamily: interStack,
        fontSize: SIZE,
        fontWeight: 600,
        fontVariantNumeric: "tabular-nums",
        letterSpacing: "0.02em",
      }}
    >
      <span
        style={{
          display: "inline-block",
          height: LINE,
          overflow: "hidden",
          color,
        }}
      >
        <span
          style={{
            display: "block",
            transform: `translateY(${(-step * LINE).toFixed(2)}px)`,
          }}
        >
          {Array.from({ length: total }, (_, k) => (
            <span
              key={k}
              style={{
                display: "block",
                height: LINE,
                lineHeight: `${LINE}px`,
              }}
            >
              {pad(k + 1)}
            </span>
          ))}
        </span>
      </span>
      <span style={{ color: rgba(color, 0.42) }}>/ {pad(total)}</span>
    </div>
  );
}
