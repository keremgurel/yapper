import { interStack } from "../../shared/ink";
import type { BeatLayout } from "./layout";
import { PILL_X } from "./layout";
import { css, darken, lighten, type Rgb } from "./mix-color";
import { themeAt, voiceAt, voicedText, type PaletteId } from "./palettes";
import { wordAt } from "./parse-words";

/**
 * The pill that never moves. It is a lens on the column: inside it the same
 * rows are drawn again in the step's ink and type voice, so a word changes
 * colour and weight exactly as it crosses the pill's edge, never before.
 */
export function BeatPill({
  words,
  palette,
  step,
  layout,
  centerY,
  width,
  color,
  scale,
  hit,
  open,
  filter,
}: {
  words: readonly string[];
  palette: PaletteId;
  step: number;
  layout: BeatLayout;
  centerY: number;
  width: number;
  color: Rgb;
  scale: { sx: number; sy: number };
  hit: number;
  /** 0 to 1 as the pill opens sideways at the start. */
  open: number;
  filter?: string;
}) {
  const { pillH, rowH } = layout;
  const near = [
    Math.floor(step) - 1,
    Math.floor(step),
    Math.floor(step) + 1,
    Math.floor(step) + 2,
  ];
  return (
    <div
      style={{
        position: "absolute",
        left: PILL_X,
        top: centerY - pillH / 2,
        width,
        height: pillH,
        borderRadius: pillH / 2,
        overflow: "hidden",
        transformOrigin: "0% 50%",
        transform: `scale(${(scale.sx * (0.55 + 0.45 * open)).toFixed(4)}, ${scale.sy.toFixed(4)})`,
        opacity: Math.min(1, open * 2.5),
        background: `linear-gradient(180deg, ${css(lighten(color, 0.16 + 0.07 * hit))} 0%, ${css(lighten(color, 0.03 * hit))} 50%, ${css(darken(color, 0.1))} 100%)`,
        boxShadow: [
          "inset 0 2px 0 rgba(255,255,255,0.5)",
          "inset 0 -3px 8px rgba(0,0,0,0.12)",
          "0 3px 6px rgba(0,0,0,0.35)",
          `0 30px 90px -20px ${css(color, 0.5 + 0.25 * hit)}`,
          `0 0 ${(40 + 60 * hit).toFixed(1)}px ${css(color, 0.18 + 0.2 * hit)}`,
        ].join(", "),
      }}
    >
      <div style={{ position: "absolute", inset: 0, filter }}>
        {near.map((i) => {
          const voice = voiceAt(
            ((i % words.length) + words.length) % words.length,
          );
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: layout.padL,
                top: pillH / 2 + (i - step) * rowH - rowH / 2,
                height: rowH,
                display: "flex",
                alignItems: "center",
                whiteSpace: "nowrap",
                fontFamily: interStack,
                fontSize: layout.size,
                fontWeight: voice.weight,
                letterSpacing: `${voice.tracking}em`,
                lineHeight: 1,
                color: themeAt(palette, i).ink,
                opacity: Math.min(1, open * 2),
              }}
            >
              {voicedText(wordAt(words, i), voice)}
            </div>
          );
        })}
      </div>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 0,
          height: pillH * 0.45,
          background:
            "linear-gradient(rgba(255,255,255,0.18), rgba(255,255,255,0))",
        }}
      />
    </div>
  );
}
