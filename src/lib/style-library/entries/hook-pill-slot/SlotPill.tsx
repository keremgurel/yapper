import type { CSSProperties } from "react";
import { interStack } from "../../shared/ink";
import { pillShadow } from "./pill-shadow";

interface Props {
  label: string;
  size: number;
  color: string;
  textColor: string;
  /** 0 seated in the slot, 1 in flight. */
  lift?: number;
  style?: CSSProperties;
}

/** One word on a rounded badge with a hairline, a lit top edge and a shadow that grows as it lifts. */
export function SlotPill({
  label,
  size,
  color,
  textColor,
  lift = 0,
  style,
}: Props) {
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        height: Math.round(size * 1.64),
        padding: `0 ${Math.round(size * 0.6)}px`,
        borderRadius: 999,
        background: color,
        border: "1px solid rgba(20,22,28,0.10)",
        boxShadow: pillShadow(6 + lift * 30),
        fontFamily: interStack,
        fontWeight: 700,
        fontSize: size,
        lineHeight: 1,
        letterSpacing: "-0.025em",
        color: textColor,
        whiteSpace: "nowrap",
        boxSizing: "border-box",
        ...style,
      }}
    >
      {label}
    </div>
  );
}
