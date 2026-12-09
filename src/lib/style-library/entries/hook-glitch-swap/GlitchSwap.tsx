"use client";

import { useMemo } from "react";
import type { StyleProps } from "../../format/style-definition";
import { DesignFrame } from "../../runtime/design-frame";
import { ramp } from "../../runtime/easing";
import { presence } from "../../runtime/presence";
import { useStyleClock } from "../../runtime/style-runtime";
import type { GlitchSwapContentSpecs } from "./content";
import { swapState } from "./glitch-motion";
import { LEAD_LINE_HEIGHT, LeadLine } from "./LeadLine";
import type { GlitchSwapOptionSpecs } from "./options";
import { layoutSwap } from "./swap-layout";
import { SwapScrim } from "./SwapScrim";
import { SwapWord, WORD_LINE_HEIGHT } from "./SwapWord";

const EXIT_S = 0.25;
const LINE_GAP = 4;

/**
 * A hook whose last word glitches through a few endings, with RGB split and
 * shifted bands for a few frames each, then snaps clean onto the real one.
 */
export function GlitchSwap({
  options,
  content,
}: StyleProps<GlitchSwapOptionSpecs, GlitchSwapContentSpecs>) {
  const { time, durationS } = useStyleClock();
  const layout = useMemo(
    () => layoutSwap(content.lead, content.words),
    [content.lead, content.words],
  );
  const shown = presence(time, durationS, 0, EXIT_S);
  if (shown <= 0 || !layout) return null;

  const { lead, words, leadSize, wordSize } = layout;
  const leadHeight = lead ? leadSize * LEAD_LINE_HEIGHT + LINE_GAP : 0;
  const total = leadHeight + wordSize * WORD_LINE_HEIGHT;
  const top = options.centerY - total / 2;

  return (
    <DesignFrame style={{ opacity: shown }}>
      <SwapScrim
        centerY={options.centerY}
        height={total}
        strength={ramp(time, 0, 0.5)}
      />
      {lead ? (
        <LeadLine
          text={lead}
          time={time}
          size={leadSize}
          top={top}
          color={options.textColor}
        />
      ) : null}
      <SwapWord
        words={words}
        state={swapState(time, words.length)}
        size={wordSize}
        top={top + leadHeight}
        textColor={options.textColor}
        accent={options.accent}
      />
    </DesignFrame>
  );
}
