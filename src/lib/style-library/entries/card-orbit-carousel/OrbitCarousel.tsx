"use client";

import { useMemo } from "react";
import type { StyleProps } from "../../format/style-definition";
import { DesignFrame } from "../../runtime/design-frame";
import { presence } from "../../runtime/presence";
import { useStyleClock } from "../../runtime/style-runtime";
import { rgba } from "../../shared/rgba";
import type { OrbitCarouselContentSpecs } from "./content";
import { CAPTION_BELOW_PX, CARD_H } from "./layout";
import { captionAt, entranceAt, spinFrame, turnAt } from "./orbit-motion";
import type { OrbitCarouselOptionSpecs } from "./options";
import { OrbitRing } from "./OrbitRing";
import { parseOrbitCards } from "./parse-cards";
import { RollingCaption } from "./RollingCaption";

const EXIT_S = 0.25;

/**
 * A ring of three to eight cards on the chest that turns once, stopping on
 * each card. The front card lights up and its name rolls in under the ring.
 * For "the eight tools I use" or "every product I tried".
 */
export function OrbitCarousel({
  options,
  content,
}: StyleProps<OrbitCarouselOptionSpecs, OrbitCarouselContentSpecs>) {
  const { time, durationS } = useStyleClock();
  const cards = useMemo(() => parseOrbitCards(content.cards), [content.cards]);
  const leaving = presence(time, durationS, 0, EXIT_S);
  if (leaving <= 0 || cards.length === 0) return null;

  const { shown, risePx } = entranceAt(time);
  const frame = spinFrame(time, cards.length);
  const spinDeg = turnAt(frame, cards.length) * 360;
  const { centerY, highlightColor } = options;

  return (
    <DesignFrame style={{ opacity: Math.min(shown, leaving) }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: centerY - CARD_H / 2 - 160,
          bottom: 0,
          background:
            "linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.32) 30%, rgba(0,0,0,0.6) 100%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `translateY(${risePx.toFixed(2)}px)`,
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 540 - 420,
            top: centerY + 60,
            width: 840,
            height: 300,
            borderRadius: "50%",
            background: `radial-gradient(ellipse at 50% 40%, ${rgba(highlightColor, 0.22)} 0%, ${rgba(highlightColor, 0)} 65%)`,
          }}
        />
        <OrbitRing
          cards={cards}
          spinDeg={spinDeg}
          centerY={centerY}
          cardColor={options.cardColor}
          highlightColor={highlightColor}
        />
        <RollingCaption
          cards={cards}
          roll={captionAt(frame, cards.length)}
          top={centerY + CAPTION_BELOW_PX}
          highlightColor={highlightColor}
        />
      </div>
    </DesignFrame>
  );
}
