import { interStack } from "../../shared/ink";
import { rgba } from "../../shared/rgba";
import { mixHex } from "./tint";

const tagBase = {
  position: "absolute",
  height: 56,
  display: "flex",
  alignItems: "center",
  gap: 12,
  borderRadius: 14,
  whiteSpace: "nowrap",
  fontFamily: interStack,
  fontSize: 26,
  transformOrigin: "100% 50%",
} as const;

/**
 * The spike's tag, pinned to the left of its top so it never runs off the
 * card, popping out with overshoot once the head has passed the top.
 */
export function SpikeTag({
  x,
  y,
  tagIn,
  value,
  color,
}: {
  x: number;
  y: number;
  tagIn: number;
  value: string;
  color: string;
}) {
  return (
    <div
      style={{
        ...tagBase,
        right: `calc(100% - ${(x - 18).toFixed(1)}px)`,
        top: y - 28,
        padding: "0 20px 0 18px",
        background: `linear-gradient(180deg, ${rgba(color, 0.24)}, ${rgba(color, 0.12)})`,
        border: `1px solid ${rgba(color, 0.55)}`,
        boxShadow: "0 14px 34px -10px rgba(0,0,0,0.6)",
        transform: `scale(${tagIn.toFixed(4)})`,
        opacity: Math.min(1, tagIn * 1.5),
      }}
    >
      <span
        style={{
          fontWeight: 800,
          letterSpacing: "0.06em",
          textTransform: "uppercase",
          color,
        }}
      >
        Spike
      </span>
      <span style={{ fontWeight: 600, color: mixHex(color, "#FFFFFF", 0.75) }}>
        {value}
      </span>
    </div>
  );
}

/** The final value's tag, solid in the line colour, left of where the head stopped. */
export function ValueTag({
  x,
  y,
  tag,
  text,
  color,
}: {
  x: number;
  y: number;
  tag: number;
  text: string;
  color: string;
}) {
  return (
    <div
      style={{
        ...tagBase,
        right: `calc(100% - ${(x - 24).toFixed(1)}px)`,
        top: y - 28,
        padding: "0 20px",
        background: color,
        color: mixHex(color, "#000000", 0.82),
        fontWeight: 800,
        boxShadow: `0 14px 34px -8px ${rgba(color, 0.45)}`,
        transform: `scale(${Math.max(0, tag).toFixed(4)})`,
        opacity: Math.min(1, tag * 1.5),
      }}
    >
      {text}
    </div>
  );
}
