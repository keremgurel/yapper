"use client";

import { useMemo } from "react";
import type { StyleProps } from "../../format/style-definition";
import { DesignFrame } from "../../runtime/design-frame";
import { presence } from "../../runtime/presence";
import { useStyleClock } from "../../runtime/style-runtime";
import { interStack } from "../../shared/ink";
import { BackCard } from "./BackCard";
import { CitationCard } from "./CitationCard";
import type { SourceCardContentSpecs } from "./content";
import type { SourceCardOptionSpecs } from "./options";
import { CARD_W } from "./paper";
import { splitQuote } from "./quote-parts";
import {
  backCardPose,
  cardPose,
  highlightAt,
  lineReveal,
  push,
} from "./source-motion";

const EXIT_S = 0.3;

/**
 * A citation for a study or article on the chest: a paper card rises tipped
 * back and settles flat, with the publisher, a bold headline and the quote,
 * then a marker sweeps across the quote's key phrase. A second card can
 * peek out behind it.
 */
export function SourceCard({
  options,
  content,
}: StyleProps<SourceCardOptionSpecs, SourceCardContentSpecs>) {
  const { time, durationS } = useStyleClock();
  const quote = useMemo(
    () => splitQuote(content.quote.trim(), content.highlight),
    [content.quote, content.highlight],
  );
  const shown = presence(time, durationS, 0, EXIT_S);
  if (shown <= 0 || !content.headline.trim()) return null;

  return (
    <DesignFrame style={{ opacity: shown, fontFamily: interStack }}>
      <div
        style={{
          position: "absolute",
          left: (1080 - CARD_W) / 2,
          width: CARD_W,
          top: options.centerY,
          transform: `translateY(-50%) scale(${push(time).toFixed(5)})`,
          perspective: 1800,
          perspectiveOrigin: "50% 100%",
        }}
      >
        {options.backCard ? <BackCard pose={backCardPose(time)} /> : null}
        <CitationCard
          pose={cardPose(time)}
          reveal={[
            lineReveal(time, 0),
            lineReveal(time, 1),
            lineReveal(time, 2),
          ]}
          publisher={content.publisher.trim()}
          date={content.date.trim()}
          headline={content.headline.trim()}
          quote={quote}
          highlight={highlightAt(time)}
          accent={options.accent}
        />
      </div>
    </DesignFrame>
  );
}
