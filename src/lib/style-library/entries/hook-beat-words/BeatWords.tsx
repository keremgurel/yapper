"use client";

import { useId, useMemo } from "react";
import type { StyleProps } from "../../format/style-definition";
import { DesignFrame } from "../../runtime/design-frame";
import { cubicBezier, lerp, ramp } from "../../runtime/easing";
import { useStyleClock } from "../../runtime/style-runtime";
import { interStack } from "../../shared/ink";
import { rgba } from "../../shared/rgba";
import { RisingWords } from "../../shared/RisingWords";
import {
  beatAt,
  FPS,
  hitGlow,
  planBeats,
  rowVelocity,
  squash,
} from "./beat-clock";
import { BeatCounter } from "./BeatCounter";
import { BeatField, FieldFeathers } from "./BeatField";
import { BeatPill } from "./BeatPill";
import type { BeatWordsContentSpecs } from "./content";
import { beatLayout, centerY, PILL_X } from "./layout";
import { mixRgb } from "./mix-color";
import type { BeatWordsOptionSpecs } from "./options";
import { themeAt, type PaletteId } from "./palettes";
import { parseWords } from "./parse-words";
import { blurFilter, VerticalBlur } from "./VerticalBlur";
import { WordColumn } from "./WordColumn";

const snappy = cubicBezier(0.16, 1, 0.3, 1);
const smooth = cubicBezier(0.65, 0, 0.35, 1);
const at = (frames: number) => frames / FPS;

/**
 * A full-screen beat between talking: a column of words steps up one row per
 * beat, a fixed pill catches each word and changes colour, and the whole
 * field changes colour on the same beat. Row, pill and field read one clock.
 */
export function BeatWords({
  options,
  content,
}: StyleProps<BeatWordsOptionSpecs, BeatWordsContentSpecs>) {
  const { time, durationS } = useStyleClock();
  const blurId = `beat-words-blur-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const words = useMemo(() => parseWords(content.words), [content.words]);
  const layout = useMemo(() => beatLayout(words), [words]);
  if (words.length === 0) return null;

  const palette = options.palette as PaletteId;
  const lead = content.lead.trim();
  const cy = centerY(Boolean(lead));
  const plan = planBeats(words.length, options.beatS, durationS);
  const state = beatAt(time, plan);
  const mixT = state.beat === 0 ? 1 : state.t;
  const prev = themeAt(palette, Math.max(0, state.beat - 1));
  const now = themeAt(palette, state.beat);
  const pill = mixRgb(prev.pill, now.pill, mixT);
  const field = mixRgb(prev.field, now.field, mixT);
  const inkW = lerp(
    layout.inkW[Math.max(0, state.beat - 1)],
    layout.inkW[state.beat],
    mixT,
  );
  const hit = hitGlow(state);

  const open = ramp(time, at(2), at(16), snappy);
  const arrive = ramp(time, at(4), at(18));
  const cam = lerp(1, 1.03, ramp(time, 0, durationS, smooth));
  const vy = rowVelocity(time, plan) * layout.rowH;
  const filter = blurFilter(blurId, Math.min(9, Math.abs(vy) * 0.16));

  return (
    <DesignFrame>
      <BeatField field={field} pill={pill} hit={hit} centerY={cy} />
      <VerticalBlur id={blurId} amount={Math.min(9, Math.abs(vy) * 0.16)} />
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `scale(${cam.toFixed(4)})`,
          transformOrigin: `${PILL_X}px ${cy}px`,
        }}
      >
        <WordColumn
          words={words}
          step={state.step}
          layout={layout}
          centerY={cy}
          hasLead={Boolean(lead)}
          arrive={arrive}
          color={options.textColor}
          filter={filter}
        />
        <BeatPill
          words={words}
          palette={palette}
          step={state.step}
          layout={layout}
          centerY={cy}
          width={inkW + layout.padL + layout.padR}
          color={pill}
          scale={squash(state)}
          hit={hit}
          open={open}
          filter={filter}
        />
        {lead ? (
          <RisingWords
            text={lead}
            size={layout.leadSize}
            startS={at(2)}
            gapS={at(4)}
            wordS={at(16)}
            style={{
              position: "absolute",
              left: PILL_X + layout.padL,
              right: 72,
              top: cy - layout.pillH / 2 - 30,
              transform: "translateY(-100%)",
              justifyContent: "flex-start",
              textAlign: "left",
              fontFamily: interStack,
              fontWeight: 300,
              lineHeight: 1.12,
              letterSpacing: "-0.03em",
              color: rgba(options.textColor, 0.94),
            }}
          />
        ) : null}
      </div>
      <FieldFeathers field={field} />
      <BeatCounter
        step={state.step}
        total={words.length}
        left={PILL_X + layout.padL}
        color={options.textColor}
        opacity={0.8 * ramp(time, 0, at(12))}
      />
    </DesignFrame>
  );
}
