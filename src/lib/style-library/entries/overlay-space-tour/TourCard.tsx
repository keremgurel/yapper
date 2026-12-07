"use client";

import type { ReactNode } from "react";
import { interStack } from "../../shared/ink";
import { rgba } from "../../shared/rgba";
import type { CardInk } from "./card-colors";
import { HoverPart } from "./HoverPart";
import type { TourCardText } from "./parse-cards";
import { CARD_H, CARD_W } from "./poses";
import { cardReveal, hoverPart } from "./reveal";
import { RisingTitle } from "./RisingTitle";
import { poseTransform, type Pose } from "./space-math";
import { StepBar } from "./StepBar";
import type { TourTimeline } from "./timeline";

export interface TourCardLook {
  cardColor: string;
  accent: string;
  ink: CardInk;
}

/**
 * One tall card at its place in space: the step bar and a big step number
 * on top, the title and its detail at the bottom. Cards away from the
 * camera dim and soften; at the overview every card lights its outline.
 */
export function TourCard({
  card,
  index,
  count,
  pose,
  focus,
  frame,
  timeline,
  skim,
  look,
}: {
  card: TourCardText;
  index: number;
  count: number;
  pose: Pose;
  focus: number;
  frame: number;
  timeline: TourTimeline;
  skim: boolean;
  look: TourCardLook;
}) {
  const { cardColor, accent, ink } = look;
  const reveal = cardReveal(frame, index, timeline);
  const dim = 0.22 + 0.78 * focus;
  const blurPx = (1 - focus) * 7;
  const lit = reveal.lit;

  const part = (k: number, ownShown: number, node: ReactNode) => {
    const hover = skim
      ? hoverPart(frame, index, k, timeline)
      : { height: 0, shown: ownShown };
    return (
      <HoverPart
        height={hover.height}
        shown={hover.shown * dim}
        blurPx={blurPx}
      >
        {node}
      </HoverPart>
    );
  };

  return (
    <div
      style={{
        position: "absolute",
        left: -CARD_W / 2,
        top: -CARD_H / 2,
        width: CARD_W,
        height: CARD_H,
        transformStyle: "preserve-3d",
        transform: `${poseTransform(pose)} translateZ(${(focus * 18).toFixed(2)}px)`,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: 52,
          overflow: "hidden",
          background: `radial-gradient(ellipse 75% 40% at 90% 0%, ${rgba(accent, 0.2)} 0%, ${rgba(accent, 0)} 70%), linear-gradient(180deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0) 38%), ${cardColor}`,
          border: `2px solid ${lit > 0.01 ? rgba(accent, 0.25 + 0.75 * lit) : ink.edge}`,
          boxSizing: "border-box",
          boxShadow: `0 40px 90px -20px rgba(0,0,0,0.6), 0 8px 24px rgba(0,0,0,0.35)${lit > 0.01 ? `, 0 0 ${(80 * lit).toFixed(1)}px ${rgba(accent, 0.45 * lit)}` : ""}`,
          opacity: dim,
          filter: blurPx > 0.05 ? `blur(${blurPx.toFixed(2)}px)` : undefined,
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          padding: "88px 84px 96px",
          boxSizing: "border-box",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          transformStyle: "preserve-3d",
          fontFamily: interStack,
        }}
      >
        <div style={{ transformStyle: "preserve-3d" }}>
          {part(
            0,
            1,
            <StepBar
              count={count}
              index={index}
              hold={Math.max(reveal.hold, lit)}
              accent={accent}
              track={ink.track}
              done={rgba(ink.text, 0.5)}
            />,
          )}
          <div style={{ height: 64 }} />
          {part(
            1,
            reveal.number,
            <div
              style={{
                fontSize: 230,
                fontWeight: 800,
                lineHeight: 0.9,
                letterSpacing: "-0.06em",
                color: accent,
                transform: skim
                  ? undefined
                  : `translateY(${((1 - reveal.number) * 50).toFixed(1)}px)`,
              }}
            >
              {String(index + 1).padStart(2, "0")}
            </div>,
          )}
        </div>
        <div style={{ transformStyle: "preserve-3d" }}>
          {part(
            2,
            1,
            <RisingTitle
              text={card.title}
              frame={skim ? Number.POSITIVE_INFINITY : frame}
              startAt={reveal.titleAt}
              color={ink.text}
            />,
          )}
          {card.detail ? (
            <>
              <div style={{ height: 34 }} />
              {part(
                3,
                reveal.detail,
                <div
                  style={{
                    fontSize: 46,
                    fontWeight: 500,
                    lineHeight: 1.25,
                    color: ink.muted,
                    textWrap: "balance",
                    transform: skim
                      ? undefined
                      : `translateY(${((1 - reveal.detail) * 18).toFixed(1)}px)`,
                  }}
                >
                  {card.detail}
                </div>,
              )}
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}
