"use client";

import { useMemo } from "react";
import type { StyleProps } from "../../format/style-definition";
import { DesignFrame } from "../../runtime/design-frame";
import { presence } from "../../runtime/presence";
import { useStyleClock } from "../../runtime/style-runtime";
import type { FlipRevealContentSpecs } from "./content";
import { FlipCard } from "./FlipCard";
import { flipPose, FPS, pushAt } from "./flip-motion";
import type { FlipRevealOptionSpecs } from "./options";
import { parseFlipCards } from "./parse-cards";
import { rowLayout } from "./row-layout";

const EXIT_S = 0.25;

/**
 * A row of two to four cards on the chest. Each turns over in turn, the
 * label on the front giving way to a big result on the back, for "three
 * things and what they got me" moments.
 */
export function FlipReveal({
  options,
  content,
}: StyleProps<FlipRevealOptionSpecs, FlipRevealContentSpecs>) {
  const { time, durationS } = useStyleClock();
  const cards = useMemo(() => parseFlipCards(content.cards), [content.cards]);
  const shown = presence(time, durationS, 0, EXIT_S);
  if (shown <= 0 || cards.length === 0) return null;

  const frame = time * FPS;
  const row = rowLayout(cards.length);
  const top = options.centerY - row.cardH / 2;

  return (
    <DesignFrame style={{ opacity: shown }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `scale(${pushAt(frame).toFixed(4)})`,
          transformOrigin: `50% ${options.centerY}px`,
        }}
      >
        {cards.map((card, i) => (
          <FlipCard
            key={i}
            card={card}
            index={i}
            pose={flipPose(frame, i)}
            left={row.lefts[i]}
            top={top}
            width={row.cardW}
            height={row.cardH}
            cardColor={options.cardColor}
            backColor={options.backColor}
            resultColor={options.resultColor}
          />
        ))}
      </div>
    </DesignFrame>
  );
}
