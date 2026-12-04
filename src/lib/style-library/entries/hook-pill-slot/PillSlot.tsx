"use client";

import { useMemo } from "react";
import type { StyleProps } from "../../format/style-definition";
import { DesignFrame } from "../../runtime/design-frame";
import { presence } from "../../runtime/presence";
import { useStyleClock } from "../../runtime/style-runtime";
import { rgba } from "../../shared/rgba";
import type { PillSlotContentSpecs } from "./content";
import type { PillSlotOptionSpecs } from "./options";
import { parseWords } from "./parse-words";
import { finalSize, pillHeight, pillSize, stemSize } from "./slot-layout";
import { beatFrames, EXIT_F, FPS, slotState, stemArrival } from "./slot-motion";
import { SlotWindow } from "./SlotWindow";
import { Stem } from "./Stem";

/** Space between the sentence start and the pill below it. */
const GAP = 30;

/**
 * A hook whose sentence holds still while the word in its pill rolls like a
 * slot machine, then lands on the last word. The sentence start sits on its
 * own lines above the slot, so a pill changing width never moves it.
 */
export function PillSlot({
  options,
  content,
}: StyleProps<PillSlotOptionSpecs, PillSlotContentSpecs>) {
  const { time, durationS } = useStyleClock();
  const words = useMemo(() => parseWords(content.words), [content.words]);
  const stem = content.stem.trim();
  const shown = presence(time, durationS, 0, EXIT_F / FPS);
  if (shown <= 0 || (!stem && !words.final)) return null;

  const frame = time * FPS;
  const sSize = stemSize(stem);
  const pSize = pillSize(words.pills);
  const beat = beatFrames(words.pills.length, durationS);
  const state = slotState(frame, words.pills.length, beat);
  const arrival = stemArrival(frame);
  const cy = options.centerY;
  const stemBottom = cy - pillHeight(pSize) / 2 - GAP;

  return (
    <DesignFrame style={{ opacity: shown }}>
      <div
        style={{
          position: "absolute",
          left: -100,
          right: -100,
          top: stemBottom - 420,
          height: cy - stemBottom + 640,
          opacity: arrival.t,
          background: `radial-gradient(ellipse 50% 50% at 50% 55%, ${rgba("#05070D", 0.5)} 0%, ${rgba("#05070D", 0.28)} 45%, ${rgba("#05070D", 0)} 100%)`,
        }}
      />
      {stem ? (
        <Stem
          text={stem}
          size={sSize}
          bottom={stemBottom}
          arrival={arrival}
          color={options.textColor}
        />
      ) : null}
      {state ? (
        <SlotWindow
          state={state}
          pills={words.pills}
          final={words.final}
          pillSize={pSize}
          finalSize={finalSize(words.final, sSize)}
          centerY={cy}
          pillColor={options.pillColor}
          pillTextColor={options.pillTextColor}
          textColor={options.textColor}
        />
      ) : null}
    </DesignFrame>
  );
}
