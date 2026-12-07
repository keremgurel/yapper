"use client";

import { useMemo } from "react";
import type { StyleProps } from "../../format/style-definition";
import { DesignFrame } from "../../runtime/design-frame";
import { presence } from "../../runtime/presence";
import { useStyleClock } from "../../runtime/style-runtime";
import type { WordRollContentSpecs } from "./content";
import type { WordRollOptionSpecs } from "./options";
import { Reel } from "./Reel";
import {
  ENTER_S,
  EXIT_S,
  mixHex,
  motionBlur,
  reelAt,
  reelSpeed,
  stepStarts,
} from "./reel-motion";
import {
  GAP_EM,
  MARGIN,
  TEXT_WIDTH,
  clampCenter,
  parseWords,
  rollLayout,
} from "./roll-layout";
import { Shade } from "./Shade";
import { Stem } from "./Stem";

/** The grey the rolling words take before they land, made from the text colour. */
const DIM_TOWARD = "#5E6472";

/**
 * A sentence whose last word is a vertical reel. The start holds still while
 * the reel rolls through the creator's words and lands on the last one.
 */
export function WordRoll({
  options,
  content,
}: StyleProps<WordRollOptionSpecs, WordRollContentSpecs>) {
  const { time, durationS, fps } = useStyleClock();
  const words = useMemo(() => parseWords(content.words), [content.words]);
  const stem = content.stem.trim();
  const layout = useMemo(() => rollLayout(stem, words), [stem, words]);
  const starts = useMemo(
    () => stepStarts(words.length - 1, durationS),
    [words.length, durationS],
  );
  const shown = presence(time, durationS, ENTER_S, EXIT_S);
  if (shown <= 0 || words.length === 0) return null;

  const { size, row, inline, above } = layout;
  const cy = clampCenter(options.centerY, layout);
  const reel = (
    <Reel
      words={words}
      p={reelAt(time, starts)}
      motion={motionBlur(reelSpeed(time, starts, fps))}
      size={size}
      row={row}
      above={above}
      dim={mixHex(options.textColor, DIM_TOWARD, 0.4)}
      accent={options.accentColor}
      style={{ flex: 1, minWidth: 0 }}
    />
  );

  return (
    <DesignFrame style={{ opacity: shown }}>
      <Shade
        cy={inline ? cy : cy - size}
        height={inline ? row * 2.2 : row * 2.8}
      />
      {inline ? (
        <div
          style={{
            position: "absolute",
            left: MARGIN,
            width: TEXT_WIDTH,
            top: cy - row * above,
            display: "flex",
            alignItems: "center",
            gap: size * GAP_EM,
          }}
        >
          {stem ? (
            <Stem text={stem} size={size} color={options.textColor} />
          ) : null}
          {reel}
        </div>
      ) : (
        <>
          <Stem
            text={stem}
            size={size}
            color={options.textColor}
            style={{
              position: "absolute",
              left: MARGIN,
              width: TEXT_WIDTH,
              bottom: 1920 - (cy - row * above),
              whiteSpace: "normal",
              textWrap: "balance",
            }}
          />
          <div
            style={{
              position: "absolute",
              left: MARGIN,
              width: TEXT_WIDTH,
              top: cy - row * above,
              display: "flex",
            }}
          >
            {reel}
          </div>
        </>
      )}
    </DesignFrame>
  );
}
