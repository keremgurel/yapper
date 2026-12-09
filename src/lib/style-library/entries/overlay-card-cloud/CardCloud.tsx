"use client";

import { useMemo } from "react";
import type { StyleProps } from "../../format/style-definition";
import { DesignFrame } from "../../runtime/design-frame";
import { clamp01, easeOutSettle, ramp } from "../../runtime/easing";
import { useStyleClock } from "../../runtime/style-runtime";
import { rgba } from "../../shared/rgba";
import {
  cardPose,
  CARD_H,
  CARD_W,
  floatY,
  gatheredAt,
  horizonLight,
  horizonY,
} from "./cloud-motion";
import { cloudCards } from "./cloud-seed";
import { ClusterTitle } from "./ClusterTitle";
import type { CardCloudContentSpecs } from "./content";
import { Horizon } from "./Horizon";
import { MiniCard } from "./minis/MiniCard";
import { luminance } from "./mix-hex";
import type { CardCloudOptionSpecs } from "./options";

const EXIT_S = 0.3;
const TITLE_TOP = 1330;

/**
 * A full-screen scene: two dozen small app cards drift out of the distance
 * over a glowing horizon and past the camera, then the hero cards gather
 * into a tidy cluster in the middle while the camera tilts up off the
 * horizon, and a title rises under them.
 */
export function CardCloud({
  options,
  content,
}: StyleProps<CardCloudOptionSpecs, CardCloudContentSpecs>) {
  const { time, durationS } = useStyleClock();
  const cards = useMemo(() => cloudCards(), []);
  const fade = clamp01((durationS - time) / EXIT_S);
  if (time < 0 || fade <= 0) return null;

  const ink = luminance(options.cardColor) > 0.5 ? "#151821" : "#FFFFFF";
  const titleColor =
    luminance(options.background) > 0.45 ? "#12151C" : "#FFFFFF";
  const done = gatheredAt(durationS);
  const posed = cards
    .map((card) => ({ card, pose: cardPose(card, time, durationS) }))
    .filter((c) => c.pose !== null)
    .sort((a, b) => a.pose!.depth - b.pose!.depth);

  return (
    <DesignFrame
      style={{
        opacity: fade * ramp(time, 0, 0.25),
        background: `radial-gradient(ellipse 80% 40% at 50% 0%, ${rgba(options.accent, 0.1)} 0%, ${rgba(options.accent, 0)} 70%), ${options.background}`,
      }}
    >
      <Horizon
        top={horizonY(time, durationS)}
        light={horizonLight(time)}
        accent={options.accent}
        background={options.background}
      />
      {posed.map(({ card, pose }, i) => {
        const p = pose!;
        const landed =
          card.slot < 0 ? 0 : ramp(time, done - 0.2, 0.6, easeOutSettle);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: p.x - CARD_W / 2,
              top: p.y - CARD_H / 2 + floatY(card.slot, time, landed),
              opacity: p.opacity,
              transform: `scale(${p.scale.toFixed(4)}) perspective(1200px) rotateX(${p.turnX.toFixed(2)}deg) rotateY(${p.turnY.toFixed(2)}deg)`,
              filter: p.blur > 0.1 ? `blur(${p.blur.toFixed(2)}px)` : undefined,
            }}
          >
            <MiniCard
              kind={card.kind}
              accent={options.accent}
              cardColor={options.cardColor}
              ink={ink}
              variant={card.variant}
            />
          </div>
        );
      })}
      <ClusterTitle
        text={content.title.trim()}
        shown={ramp(time, done - 0.35, 0.7, easeOutSettle)}
        color={titleColor}
        top={TITLE_TOP}
      />
    </DesignFrame>
  );
}
