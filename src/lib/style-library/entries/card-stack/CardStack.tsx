"use client";

import { useMemo, type ReactNode } from "react";
import type { StyleProps } from "../../format/style-definition";
import { DesignFrame } from "../../runtime/design-frame";
import { useStyleClock } from "../../runtime/style-runtime";
import { faintTextShadow, interStack } from "../../shared/ink";
import { RisingWords } from "../../shared/RisingWords";
import type { CardStackContentSpecs } from "./content";
import type { CardStackOptionSpecs } from "./options";
import { parseCards } from "./parse-cards";
import { cardPose, stackTimeline } from "./stack-motion";
import { CARD_H, StackCard } from "./StackCard";

const EXIT_S = 0.25;
/** The line above sits this far over the middle of the stack. */
const TITLE_ABOVE_PX = CARD_H / 2 + 115;
/** Inside a split's open area the whole stage is drawn smaller. */
const SLOT_STAGE = { width: 1080, height: 1080, scale: 0.62 };

/**
 * Cards dealt up from the bottom one after another, faster and faster, into
 * a loose stack that then fans out in one move. The middle card lifts out at
 * the end. For "the five tools I use" and other lists said out loud.
 */
export function CardStack({
  options,
  content,
  placement,
}: StyleProps<CardStackOptionSpecs, CardStackContentSpecs>) {
  const { time, durationS } = useStyleClock();
  const cards = useMemo(() => parseCards(content.cards), [content.cards]);
  if (cards.length === 0) return null;

  const timeline = stackTimeline(cards.length);
  const picked = options.pick ? Math.floor(cards.length / 2) : -1;
  const fade = Math.min(1, Math.max(0, (durationS - time) / EXIT_S));
  if (fade <= 0) return null;

  const stage = (centerY: number): ReactNode => (
    <>
      {content.title ? (
        <RisingWords
          text={content.title}
          size={64}
          startS={timeline.titleAt / 30}
          gapS={3 / 30}
          wordS={18 / 30}
          style={{
            position: "absolute",
            left: 80,
            right: 80,
            top: centerY - TITLE_ABOVE_PX,
            transform: "translateY(-100%)",
            fontFamily: interStack,
            fontWeight: 800,
            lineHeight: 1.05,
            letterSpacing: "-0.03em",
            color: "#FFFFFF",
            textShadow: faintTextShadow,
          }}
        />
      ) : null}
      <div style={{ position: "absolute", left: 540, top: centerY }}>
        {cards.map((card, i) => {
          const pose = cardPose(time, i, cards.length, picked, timeline);
          if (!pose.visible) return null;
          return (
            <StackCard
              key={i}
              card={card}
              index={i}
              pose={pose}
              picked={i === picked}
              surface={options.surface}
              accent={options.accent}
            />
          );
        })}
      </div>
    </>
  );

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
        {stage(SLOT_STAGE.height / 2 + 160)}
      </div>
    );
  }
  return (
    <DesignFrame style={{ opacity: fade }}>
      {stage(options.centerY)}
    </DesignFrame>
  );
}
