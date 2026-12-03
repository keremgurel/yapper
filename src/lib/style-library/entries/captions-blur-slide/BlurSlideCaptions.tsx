"use client";

import { useMemo } from "react";
import type { StyleProps } from "../../format/style-definition";
import { DesignFrame } from "../../runtime/design-frame";
import { ramp } from "../../runtime/easing";
import { useStyleClock } from "../../runtime/style-runtime";
import { blurRise } from "../../shared/blur-rise";
import { faintTextShadow, interStack } from "../../shared/ink";
import type { CaptionContentSpecs } from "../captions-plain-white/content";
import { chunkTimedWords } from "../captions-plain-white/chunk-words";
import type { BlurSlideOptionSpecs } from "./options";

/** `y` is the middle of the first line; the block starts this far above it, per pixel of type. */
const FIRST_LINE_OFFSET = 0.6;
/** The recipe is tuned in frames at 30 fps. */
const RECIPE_FPS = 30;

/**
 * Captions where each word comes out of soft focus as it is said. The whole
 * caption is laid out from its first word, so later words land in a place
 * already kept for them and the line never shifts.
 */
export function BlurSlideCaptions({
  options,
  content,
}: StyleProps<BlurSlideOptionSpecs, CaptionContentSpecs>) {
  const { time } = useStyleClock();
  const chunks = useMemo(
    () => chunkTimedWords(content.words, options.maxWords),
    [content.words, options.maxWords],
  );
  const chunk = chunks.find((c) => time >= c.start && time < c.end);
  if (!chunk) return null;

  const size = options.fontSize;
  const entrance = options.wordFrames / RECIPE_FPS;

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
          columnGap: "0.26em",
          fontFamily: interStack,
          fontWeight: Number(options.weight),
          fontSize: size,
          lineHeight: 1.08,
          letterSpacing: -0.5,
          color: options.color,
          textShadow: options.shadow ? faintTextShadow : undefined,
        }}
      >
        {chunk.words.map((word, index) => (
          <span
            key={index}
            style={blurRise(
              ramp(time, word.start, entrance),
              options.rise * size,
              options.blur * size,
            )}
          >
            {word.text}
          </span>
        ))}
      </div>
    </DesignFrame>
  );
}
