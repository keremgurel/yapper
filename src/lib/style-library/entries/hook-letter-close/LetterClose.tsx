"use client";

import { useMemo } from "react";
import type { StyleProps } from "../../format/style-definition";
import { DesignFrame } from "../../runtime/design-frame";
import { ramp } from "../../runtime/easing";
import { presence } from "../../runtime/presence";
import { useStyleClock } from "../../runtime/style-runtime";
import { CloseScrim } from "./CloseScrim";
import { ClosingWord, WORD_LINE_HEIGHT } from "./ClosingWord";
import { layoutClose } from "./close-layout";
import type { LetterCloseContentSpecs } from "./content";
import type { LetterCloseOptionSpecs } from "./options";
import { SUB_LINE_HEIGHT, SUB_SIZE, SubLine } from "./SubLine";

const EXIT_S = 0.25;
const SUB_GAP = 30;

/**
 * One heavy word arrives with its letters spread wide and soft, then the
 * tracking springs shut and the word sharpens. A sub line fades up under it.
 */
export function LetterClose({
  options,
  content,
}: StyleProps<LetterCloseOptionSpecs, LetterCloseContentSpecs>) {
  const { time, durationS } = useStyleClock();
  const layout = useMemo(() => layoutClose(content.word), [content.word]);
  const shown = presence(time, durationS, 0, EXIT_S);
  if (shown <= 0 || !layout) return null;

  const sub = content.subline.trim();
  const wordHeight = layout.size * WORD_LINE_HEIGHT;
  const subHeight = sub ? SUB_GAP + SUB_SIZE * SUB_LINE_HEIGHT : 0;
  const top = options.centerY - (wordHeight + subHeight) / 2;

  return (
    <DesignFrame style={{ opacity: shown }}>
      <CloseScrim
        centerY={options.centerY}
        height={wordHeight + subHeight}
        strength={ramp(time, 0, 0.5)}
      />
      <ClosingWord
        layout={layout}
        time={time}
        top={top}
        color={options.textColor}
      />
      {sub ? (
        <SubLine
          text={sub}
          time={time}
          top={top + wordHeight + SUB_GAP}
          color={options.accent}
        />
      ) : null}
    </DesignFrame>
  );
}
