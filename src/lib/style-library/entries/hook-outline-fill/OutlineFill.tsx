"use client";

import { useMemo } from "react";
import type { StyleProps } from "../../format/style-definition";
import { DesignFrame } from "../../runtime/design-frame";
import { ramp } from "../../runtime/easing";
import { presence } from "../../runtime/presence";
import { useStyleClock } from "../../runtime/style-runtime";
import type { OutlineFillContentSpecs } from "./content";
import { FilledWord } from "./FilledWord";
import { FillScrim } from "./FillScrim";
import {
  layoutFill,
  REST_LINE_HEIGHT,
  REST_SIZE,
  WORD_BOX_EM,
} from "./fill-layout";
import type { OutlineFillOptionSpecs } from "./options";
import { RestLines } from "./RestLines";

const EXIT_S = 0.25;
/** The SVG box has room below the baseline; the rest of the line tucks up into it. */
const REST_GAP_EM = -0.12;

/**
 * A hook whose key word is drawn as an outline first, then fills with
 * colour from the bottom like a glass filling up. The rest of the line sits
 * under it in plain white.
 */
export function OutlineFill({
  options,
  content,
}: StyleProps<OutlineFillOptionSpecs, OutlineFillContentSpecs>) {
  const { time, durationS } = useStyleClock();
  const layout = useMemo(
    () => layoutFill(content.word, content.rest),
    [content.word, content.rest],
  );
  const shown = presence(time, durationS, 0, EXIT_S);
  if (shown <= 0 || !layout) return null;

  const { word, size, rest } = layout;
  const wordHeight = WORD_BOX_EM * size;
  const restTop = wordHeight + REST_GAP_EM * size;
  const total = rest.length
    ? restTop + rest.length * REST_SIZE * REST_LINE_HEIGHT
    : wordHeight;
  const top = options.centerY - total / 2;

  return (
    <DesignFrame style={{ opacity: shown }}>
      <FillScrim
        centerY={options.centerY}
        height={total}
        strength={ramp(time, 0, 0.5)}
      />
      <FilledWord
        word={word}
        size={size}
        time={time}
        top={top}
        color={options.accent}
      />
      <RestLines
        lines={rest}
        time={time}
        top={top + restTop}
        color={options.textColor}
      />
    </DesignFrame>
  );
}
