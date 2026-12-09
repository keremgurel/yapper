import { rgba } from "../../shared/rgba";
import { mixHex } from "../../shared/mix-hex";
import { FONT_SIZE, PAD, padLeft, padRight } from "./tag-layout";
import type { ChipForm } from "./tag-motion";

const INK = "#121509";

/**
 * The first tag: typed as plain white words with a caret, then a solid chip
 * grows out from behind the words, the words turn dark, the dot pops in on
 * the left and the whole chip bounces. The words never move inside it.
 */
export function FormingChip({
  text,
  typed,
  caret,
  form,
  left,
  top,
  accent,
}: {
  text: string;
  typed: number;
  caret: number;
  form: ChipForm;
  left: number;
  top: number;
  accent: string;
}) {
  const g = form.grow;
  const padY = PAD.y * FONT_SIZE;
  const dot = PAD.dot * FONT_SIZE;
  return (
    <div
      style={{
        position: "absolute",
        left,
        top,
        transform: `translateY(-50%) scale(${form.scale.toFixed(4)})`,
        transformOrigin: "40% 50%",
        whiteSpace: "nowrap",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: -padY * g,
          bottom: -padY * g,
          left: -padLeft() * g,
          right: -padRight() * g,
          borderRadius: 999,
          opacity: Math.min(1, g * 1.6),
          background: `linear-gradient(180deg, ${rgba("#FFFFFF", 0.35)} 0%, ${rgba("#FFFFFF", 0)} 50%), ${accent}`,
          boxShadow: `inset 0 2px 0 ${rgba("#FFFFFF", 0.6)}, inset 0 -3px 10px ${rgba("#000000", 0.12)}, 0 14px 40px ${rgba(accent, 0.42 * g)}, 0 8px 20px ${rgba("#000000", 0.28 * g)}`,
        }}
      />
      <div
        style={{
          position: "absolute",
          top: "50%",
          left: -(PAD.dotGap * FONT_SIZE) - dot,
          width: dot,
          height: dot,
          marginTop: -dot / 2,
          borderRadius: "50%",
          background: INK,
          transform: `scale(${form.dot.toFixed(4)})`,
        }}
      />
      <span
        style={{
          position: "relative",
          color: mixHex("#FFFFFF", INK, g),
          textShadow:
            g < 0.5
              ? `0 2px 16px ${rgba("#000000", 0.5 * (1 - 2 * g))}`
              : "none",
        }}
      >
        {text.slice(0, typed)}
        {caret > 0 ? (
          <span
            style={{
              position: "absolute",
              right: -16,
              top: "8%",
              bottom: "6%",
              width: 7,
              borderRadius: 4,
              background: accent,
              opacity: caret,
              boxShadow: `0 0 14px ${rgba(accent, 0.7)}`,
            }}
          />
        ) : null}
      </span>
    </div>
  );
}
