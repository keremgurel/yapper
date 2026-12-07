import { interStack } from "../../shared/ink";
import { UNIT } from "./pill-layout";

/** The recipe's 0.13 lifted for a moving take behind it, still faint enough to read as a ghost. */
export const GHOST_OPACITY = 0.22;

/** A faint neighbour word above or below the pill, drifting at half the wheel's speed. */
export function Ghost({
  word,
  top,
  driftPx,
  opacity,
  scale,
  color,
}: {
  word: string | undefined;
  top: number;
  driftPx: number;
  opacity: number;
  scale: number;
  color: string;
}) {
  if (!word) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: "50%",
        top: top * scale,
        transform: `translateX(-50%) translateY(${(-driftPx).toFixed(2)}px)`,
        whiteSpace: "nowrap",
        fontFamily: interStack,
        fontWeight: 700,
        fontSize: UNIT.pillSize * scale,
        lineHeight: 1.15,
        color,
        opacity,
      }}
    >
      {word}
    </div>
  );
}
