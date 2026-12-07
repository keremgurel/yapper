import type { CSSProperties } from "react";
import { interStack } from "../../shared/ink";

/**
 * The type every layer of a word shares. The padding matters: masks and
 * background clips only paint inside the box, so without it they cut off
 * descenders and the last letter's right edge and the outline shows through.
 */
export const wordType = (size: number): CSSProperties => ({
  fontFamily: interStack,
  fontSize: size,
  fontWeight: 800,
  letterSpacing: "-0.045em",
  lineHeight: 1,
  whiteSpace: "nowrap",
  padding: "0.08em 0.1em 0.28em",
});

/** A layer drawn exactly over the outline layer. */
export const overlayLayer = (size: number): CSSProperties => ({
  ...wordType(size),
  position: "absolute",
  inset: 0,
});
