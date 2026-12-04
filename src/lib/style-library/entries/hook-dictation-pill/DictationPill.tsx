"use client";

import type { StyleProps } from "../../format/style-definition";
import { DesignFrame } from "../../runtime/design-frame";
import { useStyleClock } from "../../runtime/style-runtime";
import { AmbientGlow } from "./AmbientGlow";
import type { DictationPillContentSpecs } from "./content";
import { caretAt, glowAt, pillPose, typedCount } from "./dictation-motion";
import { GlassPill } from "./GlassPill";
import type { DictationPillOptionSpecs } from "./options";
import { PILL_WIDTH, pillLayout } from "./pill-layout";
import { TypedLine } from "./TypedLine";
import { VoiceButton } from "./VoiceButton";

/**
 * A hook typed into a frosted voice box: the pill lands, a caret leads, the
 * line types in evenly and the warm light inside and behind the pill gives
 * way to the words, ending as a neutral glass bar.
 *
 * Nothing above the pill may carry opacity or a filter: either would cut the
 * pill's backdrop blur off from the take.
 */
export function DictationPill({
  options,
  content,
}: StyleProps<DictationPillOptionSpecs, DictationPillContentSpecs>) {
  const { time, durationS } = useStyleClock();
  const text = content.line.trim();
  if (!text || time < 0 || time > durationS) return null;

  const layout = pillLayout(text);
  const left = (1080 - PILL_WIDTH) / 2;
  const top = options.centerY - layout.height / 2;
  const pose = pillPose(time, durationS);
  const glow = glowAt(time, text.length);

  return (
    <DesignFrame>
      <AmbientGlow
        glow={glow}
        warm={options.glow}
        highlight={options.glowHighlight}
        left={left}
        top={top}
        height={layout.height}
        opacity={pose.opacity}
      />
      <GlassPill
        left={left}
        top={top}
        height={layout.height}
        pose={pose}
        glow={glow}
        warm={options.glow}
        highlight={options.glowHighlight}
      >
        <TypedLine
          text={text}
          typed={typedCount(time, text.length)}
          caret={caretAt(time, text.length)}
          glow={glow}
          warm={options.glow}
          fontSize={layout.fontSize}
        />
        <VoiceButton glow={glow} warm={options.glow} time={time} />
      </GlassPill>
    </DesignFrame>
  );
}
