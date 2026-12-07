"use client";

import { useMemo } from "react";
import type { StyleProps } from "../../format/style-definition";
import { DesignFrame } from "../../runtime/design-frame";
import { presence } from "../../runtime/presence";
import { useStyleClock } from "../../runtime/style-runtime";
import type { RingWordsContentSpecs } from "./content";
import { HorizonLine } from "./HorizonLine";
import { LinkedRings } from "./LinkedRings";
import type { RingWordsOptionSpecs } from "./options";
import { fitWordSize, parseRelayWords } from "./parse-words";
import { RelayWord } from "./RelayWord";
import { FPS, SLOTS, cameraScale, envelope, flare } from "./relay-motion";
import { SpinRing } from "./SpinRing";
import { StageLight } from "./StageLight";

const CX = 540;
/** The whole block leaves in the recipe's 10 frame exit. */
const EXIT_S = 10 / FPS;

/**
 * Three words above the face, one after another, each with its own geometry:
 * a braking dashed ring, three rings that lock together, and for the last a
 * chrome sheen that settles to clean colour.
 */
export function RingWords({
  options,
  content,
}: StyleProps<RingWordsOptionSpecs, RingWordsContentSpecs>) {
  const { time, durationS } = useStyleClock();
  const words = useMemo(() => parseRelayWords(content.words), [content.words]);
  const shown = presence(time, durationS, 0, EXIT_S);
  if (shown <= 0 || words.length === 0) return null;
  const f = time * FPS;
  const cy = options.centerY;
  const size = fitWordSize(words);
  const env = SLOTS.map((slot) => envelope(f, slot));
  const lastIndex = SLOTS.length - 1;

  return (
    <DesignFrame style={{ opacity: shown }}>
      <StageLight cy={cy} flare={flare(f)} color={options.ringColor} />
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `scale(${cameraScale(f).toFixed(4)})`,
          transformOrigin: `${CX}px ${cy}px`,
        }}
      >
        <svg
          width={1080}
          height={1920}
          style={{ position: "absolute", inset: 0, overflow: "visible" }}
          aria-hidden
        >
          {env[0].alive && words[0] ? (
            <SpinRing
              f={f}
              fade={1 - env[0].tout}
              cx={CX}
              cy={cy}
              color={options.ringColor}
            />
          ) : null}
          {env[1].alive && words[1] ? (
            <LinkedRings
              f={f}
              slot={SLOTS[1]}
              tin={env[1].tin}
              tout={env[1].tout}
              cx={CX}
              cy={cy}
              color={options.ringColor}
            />
          ) : null}
        </svg>
        {words[lastIndex] ? (
          <HorizonLine
            f={f}
            top={cy + Math.round(size * 0.69)}
            color={options.wordColor}
          />
        ) : null}
        {SLOTS.map((slot, i) =>
          env[i].alive && words[i] ? (
            <RelayWord
              key={i}
              f={f}
              slot={slot}
              word={words[i]}
              size={size}
              last={i === lastIndex}
              cx={CX}
              cy={cy}
              color={options.wordColor}
              sheenColor={options.ringColor}
            />
          ) : null,
        )}
      </div>
    </DesignFrame>
  );
}
