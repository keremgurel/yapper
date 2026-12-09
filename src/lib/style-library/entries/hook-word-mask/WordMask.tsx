"use client";

import type { StyleProps } from "../../format/style-definition";
import { DesignFrame } from "../../runtime/design-frame";
import { ramp } from "../../runtime/easing";
import { presence } from "../../runtime/presence";
import { useStyleClock } from "../../runtime/style-runtime";
import type { WordMaskContentSpecs } from "./content";
import { wordSize } from "./mask-layout";
import { MaskedWord, WORD_LINE_HEIGHT } from "./MaskedWord";
import { MaskScrim } from "./MaskScrim";
import type { WordMaskOptionSpecs } from "./options";
import { LINE_LINE_HEIGHT, LINE_SIZE, UnderLine } from "./UnderLine";

const EXIT_S = 0.25;
const LINE_GAP = 22;

/**
 * One huge word that works as a window: a bright gradient drifts through
 * its letters while it settles from a little too big, then a smaller line
 * sets under it. The light keeps moving while it holds.
 */
export function WordMask({
  options,
  content,
}: StyleProps<WordMaskOptionSpecs, WordMaskContentSpecs>) {
  const { time, durationS } = useStyleClock();
  const shown = presence(time, durationS, 0, EXIT_S);
  const word = content.word.trim();
  if (shown <= 0 || !word) return null;

  const size = wordSize(word);
  const line = content.line.trim();
  const wordHeight = size * WORD_LINE_HEIGHT;
  const lineHeight = line ? LINE_GAP + LINE_SIZE * LINE_LINE_HEIGHT : 0;
  const top = options.centerY - (wordHeight + lineHeight) / 2;

  return (
    <DesignFrame style={{ opacity: shown }}>
      <MaskScrim
        centerY={options.centerY}
        height={wordHeight + lineHeight}
        strength={ramp(time, 0, 0.5)}
      />
      <MaskedWord
        word={word}
        size={size}
        time={time}
        top={top}
        from={options.from}
        to={options.to}
      />
      {line ? (
        <UnderLine
          text={line}
          time={time}
          top={top + wordHeight + LINE_GAP}
          color={options.textColor}
        />
      ) : null}
    </DesignFrame>
  );
}
