"use client";

import { useMemo } from "react";
import type { StyleProps } from "../../format/style-definition";
import { DesignFrame } from "../../runtime/design-frame";
import { useStyleClock } from "../../runtime/style-runtime";
import { faintTextShadow, interStack } from "../../shared/ink";
import type { CaptionContentSpecs } from "../captions-plain-white/content";
import { chunkTimedWords } from "../captions-plain-white/chunk-words";
import { KaraokeWord } from "./KaraokeWord";
import type { KaraokeOptionSpecs } from "./options";

/** `y` is the middle of the first line; the block starts this far above it, per pixel of type. */
const FIRST_LINE_OFFSET = 0.6;
/** The recipe's 8 px reading line under 150 px type, kept as a share of the type size. */
const LINE_RATIO = 8 / 150;

/**
 * Captions where each word fills with colour from left to right exactly over
 * the time it is spoken, then settles. Nothing moves: only colour follows the
 * voice.
 */
export function KaraokeCaptions({
  options,
  content,
}: StyleProps<KaraokeOptionSpecs, CaptionContentSpecs>) {
  const { time } = useStyleClock();
  const chunks = useMemo(
    () => chunkTimedWords(content.words, options.maxWords),
    [content.words, options.maxWords],
  );
  const chunk = chunks.find((c) => time >= c.start && time < c.end);
  if (!chunk) return null;

  const size = options.fontSize;

  return (
    <DesignFrame>
      <div
        style={{
          position: "absolute",
          top: options.y - size * FIRST_LINE_OFFSET,
          left: options.sideMargin,
          right: options.sideMargin,
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          columnGap: "0.28em",
          rowGap: size * 0.12,
          fontFamily: interStack,
          fontWeight: Number(options.weight),
          fontSize: size,
          lineHeight: 1.08,
          letterSpacing: -0.5,
          textShadow: options.shadow ? faintTextShadow : undefined,
        }}
      >
        {chunk.words.map((word, index) => (
          <KaraokeWord
            key={index}
            word={word}
            time={time}
            unlitColor={options.unlitColor}
            litColor={options.litColor}
            spokenColor={options.spokenColor}
            showLine={options.readingLine}
            lineHeight={Math.max(4, Math.round(size * LINE_RATIO * 1.4))}
          />
        ))}
      </div>
    </DesignFrame>
  );
}
