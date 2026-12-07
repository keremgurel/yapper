import type { CSSProperties } from "react";
import { interStack } from "../../shared/ink";

/** The one type of the piece: the start and the rolling words share it, as the card insists. */
export const rollType = (size: number): CSSProperties => ({
  fontFamily: interStack,
  fontWeight: 800,
  fontSize: size,
  letterSpacing: "-0.02em",
  lineHeight: 1.04,
  whiteSpace: "nowrap",
  textShadow: "0 2px 22px rgba(0,0,0,0.45)",
});
