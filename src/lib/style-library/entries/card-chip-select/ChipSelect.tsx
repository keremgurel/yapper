"use client";

import { useMemo, type ReactNode } from "react";
import type { StyleProps } from "../../format/style-definition";
import { DesignFrame } from "../../runtime/design-frame";
import { useStyleClock } from "../../runtime/style-runtime";
import { faintTextShadow, interStack } from "../../shared/ink";
import { CHIP_H, chipLayout, parseChoices } from "./chip-layout";
import {
  FPS,
  QUESTION_WORDS,
  chipIn,
  otherOpacity,
  pickedPose,
  questionOut,
} from "./chip-motion";
import type { ChipSelectContentSpecs } from "./content";
import { MaskRise } from "./MaskRise";
import type { ChipSelectOptionSpecs } from "./options";
import { PickedChip } from "./PickedChip";
import { PlainChip } from "./PlainChip";
import { PressPointer } from "./PressPointer";
import { ResultLine } from "./ResultLine";

const EXIT_S = 0.25;
const SLOT_STAGE = { width: 1080, height: 1080, scale: 0.62, top: 260 };

/**
 * Option chips fade in, one gets pressed and turns dark while the rest dim
 * in place, then the rest clear, the picked chip moves up and a result rises
 * under it. For "which one did I pick" moments, plans and polls.
 */
export function ChipSelect({
  options,
  content,
  placement,
}: StyleProps<ChipSelectOptionSpecs, ChipSelectContentSpecs>) {
  const { time, durationS } = useStyleClock();
  const labels = useMemo(
    () => parseChoices(content.choices),
    [content.choices],
  );
  if (labels.length === 0) return null;
  const fade = Math.min(1, Math.max(0, (durationS - time) / EXIT_S));
  if (fade <= 0) return null;

  const frame = time * FPS;
  const picked =
    Math.min(labels.length, Math.max(1, Math.round(content.picked))) - 1;
  const pose = pickedPose(frame);
  const leave = questionOut(frame);

  const stage = (top: number, scrim: boolean): ReactNode => {
    const layout = chipLayout(
      labels,
      picked,
      top,
      content.question,
      content.result,
    );
    const box = layout.chips[picked];
    const dx = (540 - (box.x + box.width / 2)) * pose.lift;
    const dy = (layout.settledY - (box.y + CHIP_H / 2)) * pose.lift;
    return (
      <>
        {scrim ? (
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: Math.max(0, top - 260),
              height: layout.bottom - Math.max(0, top - 260) + 260,
              background:
                "radial-gradient(ellipse 75% 50% at 50% 50%, rgba(0,0,0,0.42) 0%, rgba(0,0,0,0.22) 55%, rgba(0,0,0,0) 100%)",
              opacity: chipIn(frame, 0),
            }}
          />
        ) : null}
        {content.question && leave < 1 ? (
          <div
            style={{
              position: "absolute",
              left: 70,
              right: 70,
              top: layout.questionTop,
              textAlign: "center",
              fontFamily: interStack,
              fontSize: layout.questionSize,
              fontWeight: 700,
              lineHeight: 1.1,
              letterSpacing: "-0.03em",
              color: options.textColor,
              textShadow: faintTextShadow,
              whiteSpace: "nowrap",
              opacity: 1 - leave,
              transform: `translateY(${(-30 * leave).toFixed(2)}px)`,
            }}
          >
            <MaskRise
              text={content.question}
              by="word"
              frame={frame}
              {...QUESTION_WORDS}
            />
          </div>
        ) : null}
        {labels.map((label, i) =>
          i === picked ? null : (
            <PlainChip
              key={i}
              label={label}
              box={layout.chips[i]}
              rise={chipIn(frame, i)}
              opacity={otherOpacity(frame, i)}
              color={options.chipColor}
            />
          ),
        )}
        <PickedChip
          label={labels[picked]}
          box={box}
          rise={chipIn(frame, picked)}
          pose={pose}
          dx={dx}
          dy={dy}
          chipColor={options.chipColor}
          pickedColor={options.pickedColor}
          glow={options.accent}
        />
        <ResultLine
          frame={frame}
          result={content.result}
          note={content.note}
          top={layout.resultTop}
          size={layout.resultSize}
          noteTop={layout.noteTop}
          textColor={options.textColor}
          noteColor={options.pickedColor}
        />
        <PressPointer
          frame={frame}
          from={{ x: 1000, y: box.y + 240 }}
          to={{ x: box.x + box.width * 0.62, y: box.y + CHIP_H * 0.58 }}
        />
      </>
    );
  };

  if (placement === "slot") {
    return (
      <div
        style={{
          position: "relative",
          flex: "none",
          width: SLOT_STAGE.width,
          height: SLOT_STAGE.height,
          transform: `scale(${SLOT_STAGE.scale})`,
          opacity: fade,
        }}
      >
        {stage(SLOT_STAGE.top, false)}
      </div>
    );
  }
  return (
    <DesignFrame style={{ opacity: fade }}>
      {stage(options.top, true)}
    </DesignFrame>
  );
}
