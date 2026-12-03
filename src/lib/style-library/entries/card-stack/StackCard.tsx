"use client";

import { useId } from "react";
import { interStack } from "../../shared/ink";
import { rgba } from "../../shared/rgba";
import type { StackCardText } from "./parse-cards";
import type { CardPose } from "./stack-motion";

export const CARD_W = 300;
export const CARD_H = 400;

const SURFACES = {
  light: {
    face: "#F7F8FB",
    ink: "#12151C",
    muted: "rgba(18,21,28,0.56)",
    line: "rgba(18,21,28,0.08)",
    shadow: "#0B1020",
  },
  dark: {
    face: "#16181F",
    ink: "#FFFFFF",
    muted: "rgba(255,255,255,0.6)",
    line: "rgba(255,255,255,0.1)",
    shadow: "#000000",
  },
} as const;

export type StackSurface = keyof typeof SURFACES;

/** Two soft shadows whose spread follows how high the card is. */
const liftShadow = (elevation: number, color: string) =>
  `0 ${(elevation * 0.35).toFixed(1)}px ${(elevation * 0.9).toFixed(1)}px ${rgba(color, 0.18)}, 0 ${(elevation * 0.08).toFixed(1)}px ${(elevation * 0.25).toFixed(1)}px ${rgba(color, 0.22)}`;

/**
 * One card of the stack at its pose: a big number, the title and an optional
 * detail. The picked card takes the accent as its face. The swing happens
 * around a point below the card, so the fan opens from the wrist.
 */
export function StackCard({
  card,
  index,
  pose,
  picked,
  surface,
  accent,
}: {
  card: StackCardText;
  index: number;
  pose: CardPose;
  picked: boolean;
  surface: StackSurface;
  accent: string;
}) {
  const blurId = useId().replace(/:/g, "");
  const colors = SURFACES[surface];
  const face = picked ? accent : colors.face;
  const ink = picked ? "#FFFFFF" : colors.ink;
  const muted = picked ? "rgba(255,255,255,0.72)" : colors.muted;
  const blurred = pose.blurPx > 0.4;

  return (
    <div
      style={{
        position: "absolute",
        left: -CARD_W / 2,
        top: -CARD_H / 2,
        width: CARD_W,
        height: CARD_H,
        transformOrigin: "50% 130%",
        transform: `translate(${pose.x.toFixed(2)}px, ${pose.y.toFixed(2)}px) rotate(${pose.rotateDeg.toFixed(3)}deg) scale(${pose.scale.toFixed(4)})`,
        zIndex: index,
      }}
    >
      {blurred ? (
        <svg width={0} height={0} style={{ position: "absolute" }} aria-hidden>
          <filter id={blurId} x="-10%" y="-30%" width="120%" height="160%">
            <feGaussianBlur stdDeviation={`0 ${pose.blurPx.toFixed(2)}`} />
          </filter>
        </svg>
      ) : null}
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: 26,
          overflow: "hidden",
          background: face,
          border: `1px solid ${picked ? "transparent" : colors.line}`,
          boxSizing: "border-box",
          boxShadow:
            liftShadow(pose.elevation, colors.shadow) +
            (pose.ring > 0
              ? `, 0 0 0 ${(4 * pose.ring).toFixed(2)}px ${rgba(accent, 0.45 * pose.ring)}`
              : ""),
          filter: blurred ? `url(#${blurId})` : undefined,
          fontFamily: interStack,
          padding: "30px 30px 34px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        <div
          style={{
            fontSize: 112,
            fontWeight: 800,
            lineHeight: 1,
            letterSpacing: "-0.05em",
            color: picked ? "rgba(255,255,255,0.9)" : rgba(accent, 0.9),
          }}
        >
          {String(index + 1).padStart(2, "0")}
        </div>
        <div>
          <div
            style={{
              fontSize: 36,
              fontWeight: 750,
              lineHeight: 1.05,
              letterSpacing: "-0.03em",
              color: ink,
              overflowWrap: "anywhere",
            }}
          >
            {card.title}
          </div>
          {card.detail ? (
            <div
              style={{
                marginTop: 12,
                fontSize: 24,
                fontWeight: 500,
                lineHeight: 1.2,
                color: muted,
              }}
            >
              {card.detail}
            </div>
          ) : null}
        </div>
        {pose.sheen > 0 && pose.sheen < 1 ? (
          <div
            style={{
              position: "absolute",
              top: -40,
              bottom: -40,
              width: 90,
              left: `${-30 + pose.sheen * 160}%`,
              transform: "rotate(18deg)",
              background:
                "linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.4), rgba(255,255,255,0))",
            }}
          />
        ) : null}
      </div>
    </div>
  );
}
