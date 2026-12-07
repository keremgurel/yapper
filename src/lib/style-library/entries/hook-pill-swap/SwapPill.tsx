import { interStack } from "../../shared/ink";
import { rgba } from "../../shared/rgba";
import { UNIT } from "./pill-layout";

interface Props {
  words: readonly string[];
  /** How far the wheel has turned, in words. */
  pos: number;
  /** The pill's current width in px. */
  width: number;
  scale: number;
  color: string;
  textColor: string;
}

/**
 * The pill: a clipped badge holding a column of every word, which slides up
 * one pill height per swap while the badge eases to the next word's width.
 */
export function SwapPill({
  words,
  pos,
  width,
  scale,
  color,
  textColor,
}: Props) {
  const h = UNIT.pillHeight * scale;
  return (
    <div
      style={{
        position: "relative",
        flex: "none",
        width,
        height: h,
        borderRadius: 999,
        background: color,
        boxShadow: `inset 0 ${(1.2 * scale).toFixed(1)}px 0 ${rgba("#FFFFFF", 0.22)}, 0 ${(8 * scale).toFixed(1)}px ${(24 * scale).toFixed(1)}px ${rgba("#0A0C14", 0.34)}`,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 0,
          transform: `translateY(${(-pos * h).toFixed(2)}px)`,
        }}
      >
        {words.map((word, i) => (
          <div
            key={`${i}-${word}`}
            style={{
              height: h,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              whiteSpace: "nowrap",
              fontFamily: interStack,
              fontWeight: 700,
              fontSize: UNIT.pillSize * scale,
              lineHeight: 1,
              color: textColor,
            }}
          >
            {word}
          </div>
        ))}
      </div>
    </div>
  );
}
