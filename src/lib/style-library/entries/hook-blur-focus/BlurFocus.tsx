"use client";

import { useMemo } from "react";
import type { StyleProps } from "../../format/style-definition";
import { DesignFrame } from "../../runtime/design-frame";
import { ramp } from "../../runtime/easing";
import { presence } from "../../runtime/presence";
import { useStyleClock } from "../../runtime/style-runtime";
import { interStack } from "../../shared/ink";
import type { BlurFocusContentSpecs } from "./content";
import { FocusScrim } from "./FocusScrim";
import { FocusWord } from "./FocusWord";
import { GAP_EM, layoutFocus, LINE_HEIGHT } from "./focus-layout";
import { leadFocus, wordFocus } from "./focus-motion";
import type { BlurFocusOptionSpecs } from "./options";

const EXIT_S = 0.25;

/**
 * An opening hook that racks into focus: the first word fills the frame,
 * soft and see-through, and pulls back sharp into its slot. Then each
 * following word does the same in place, and the hook holds.
 */
export function BlurFocus({
  options,
  content,
}: StyleProps<BlurFocusOptionSpecs, BlurFocusContentSpecs>) {
  const { time, durationS } = useStyleClock();
  const layout = useMemo(() => layoutFocus(content.hook), [content.hook]);
  const shown = presence(time, durationS, 0, EXIT_S);
  if (shown <= 0 || !layout) return null;

  const { size, lines, height, leadX, leadY, leadScale } = layout;
  const top = options.centerY - height / 2;
  const count = lines.reduce((n, l) => n + l.length, 0);
  let index = 0;

  return (
    <DesignFrame style={{ opacity: shown }}>
      <FocusScrim
        centerY={options.centerY}
        height={height}
        strength={ramp(time, 0.1, 0.6)}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          top,
          width: 1080,
          fontFamily: interStack,
          fontWeight: 800,
          fontSize: size,
          lineHeight: LINE_HEIGHT,
          letterSpacing: "-0.035em",
          textShadow: "0 2px 24px rgba(0,0,0,0.42), 0 1px 3px rgba(0,0,0,0.3)",
        }}
      >
        {lines.map((words, row) => (
          <div
            key={row}
            style={{
              display: "flex",
              justifyContent: "center",
              gap: `${GAP_EM}em`,
              whiteSpace: "nowrap",
            }}
          >
            {words.map((word) => {
              const at = index++;
              const last = at === count - 1 && count > 1;
              return (
                <FocusWord
                  key={at}
                  word={word}
                  focus={
                    at === 0 ? leadFocus(time, leadScale) : wordFocus(time, at)
                  }
                  dx={at === 0 ? 540 - leadX : 0}
                  dy={at === 0 ? height / 2 - leadY : 0}
                  color={last ? options.accent : options.textColor}
                />
              );
            })}
          </div>
        ))}
      </div>
    </DesignFrame>
  );
}
