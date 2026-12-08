"use client";

import { useMemo } from "react";
import type { StyleProps } from "../../format/style-definition";
import { DesignFrame } from "../../runtime/design-frame";
import { presence } from "../../runtime/presence";
import { useOnPreviewStage, useStyleClock } from "../../runtime/style-runtime";
import { rgba } from "../../shared/rgba";
import type { PillSwapContentSpecs } from "./content";
import { Ghost, GHOST_OPACITY } from "./Ghost";
import type { PillSwapOptionSpecs } from "./options";
import { parseWords } from "./parse-words";
import { fitScale, pillWidths, UNIT } from "./pill-layout";
import {
  EXIT_S,
  ghostState,
  lineArrival,
  pillWidthAt,
  swapTiming,
  wheelPosition,
} from "./pill-motion";
import { SideWords } from "./SideWords";
import { SwapPill } from "./SwapPill";
import { useLineWidths } from "./use-line-widths";

/**
 * A hook sentence with a pill in the middle of it. The word in the pill rolls
 * up to the next, and the pill stretches or shrinks to each word's width, so
 * the words on both sides are pushed apart and pulled back in.
 */
export function PillSwap({
  options,
  content,
}: StyleProps<PillSwapOptionSpecs, PillSwapContentSpecs>) {
  const { time, durationS } = useStyleClock();
  const onStage = useOnPreviewStage();
  const words = useMemo(() => parseWords(content.words), [content.words]);
  const before = content.before.trim();
  const after = content.after.trim();
  const line = useLineWidths(before, words, after);
  const shown = presence(time, durationS, 0, EXIT_S);
  if (shown <= 0 || words.length === 0) return null;

  const scale = fitScale(line);
  const timing = swapTiming(words.length, durationS);
  const pos = wheelPosition(time, words.length, timing);
  const width = pillWidthAt(pos, pillWidths(line.words)) * scale;
  const ghost = ghostState(pos);
  const ghostOpacity = GHOST_OPACITY * ghost.settle;
  const driftPx = ghost.drift * UNIT.pillHeight * scale;
  const arrival = lineArrival(time);
  const cy = options.centerY;
  const h = UNIT.pillHeight * scale;

  return (
    <DesignFrame style={{ opacity: shown }}>
      {onStage ? null : (
        <div
          style={{
            position: "absolute",
            left: -120,
            right: -120,
            top: cy - 330,
            height: 660,
            opacity: arrival.t,
            background: `radial-gradient(ellipse 50% 50% at 50% 50%, ${rgba("#05070D", 0.52)} 0%, ${rgba("#05070D", 0.26)} 50%, ${rgba("#05070D", 0)} 100%)`,
          }}
        />
      )}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: cy - h / 2,
          height: h,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          opacity: arrival.t,
          transform: `translateY(${arrival.y.toFixed(2)}px)`,
          filter:
            arrival.blur > 0 ? `blur(${arrival.blur.toFixed(2)}px)` : undefined,
        }}
      >
        <SideWords text={before} scale={scale} color={options.textColor} />
        <div
          style={{
            position: "relative",
            flex: "none",
            margin: `0 ${UNIT.pillMargin * scale}px`,
          }}
        >
          <SwapPill
            words={words}
            pos={pos}
            width={width}
            scale={scale}
            color={options.pillColor}
            textColor={options.pillTextColor}
          />
          <Ghost
            word={words[ghost.near - 1]}
            top={UNIT.ghostAbove}
            driftPx={driftPx}
            opacity={ghostOpacity}
            scale={scale}
            color={options.textColor}
          />
          <Ghost
            word={words[ghost.near + 1]}
            top={UNIT.ghostBelow}
            driftPx={driftPx}
            opacity={ghostOpacity}
            scale={scale}
            color={options.textColor}
          />
        </div>
        <SideWords text={after} scale={scale} color={options.textColor} />
      </div>
    </DesignFrame>
  );
}
