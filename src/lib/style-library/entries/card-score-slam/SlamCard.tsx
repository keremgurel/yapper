"use client";

import { interStack } from "../../shared/ink";
import { rgba } from "../../shared/rgba";
import { fitNumberSize } from "./fit-number";
import type { CardPose } from "./slam-motion";
import { followers } from "./slam-motion";

export const CARD_W = 920;
const PAD_X = 56;
const NUMBER_MAX = 200;
const NUMBER_MIN = 96;
/** The number lands a second time from 1.16 times its size, so it is fitted to leave room for that. */
const POP = 1.16;

/** Shadows that grow and soften with how far in front of the camera the card is. */
const cardShadow = (h: number) =>
  `0 ${(2 + h * 14).toFixed(1)}px ${(6 + h * 24).toFixed(1)}px ${rgba("#000000", 0.5 - h * 0.25)}, ` +
  `0 ${(40 + h * 80).toFixed(1)}px ${(90 + h * 120).toFixed(1)}px -20px ${rgba("#000000", 0.85 - h * 0.3)}, ` +
  `inset 0 1px 0 ${rgba("#FFFFFF", 0.14)}, inset 0 0 0 1px ${rgba("#FFFFFF", 0.09)}`;

/**
 * The card at its pose: the number, a line wiped under it in the burst
 * colour, and the label. The number and the label land a second time after
 * the card does.
 */
export function SlamCard({
  frame,
  pose,
  number,
  label,
  numberColor,
  burstColor,
  cardColor,
}: {
  frame: number;
  pose: CardPose;
  number: string;
  label: string;
  numberColor: string;
  burstColor: string;
  cardColor: string;
}) {
  const follow = followers(frame);
  const size = fitNumberSize(
    number,
    (CARD_W - PAD_X * 2) / POP,
    NUMBER_MAX,
    NUMBER_MIN,
  );

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: CARD_W,
        transform: `translate(-50%, -50%) translateY(${pose.dy.toFixed(2)}px) rotate(${pose.rotateDeg.toFixed(3)}deg) scale(${pose.scale.toFixed(4)})`,
        opacity: pose.opacity,
        filter:
          pose.blurPx > 0.4 ? `blur(${pose.blurPx.toFixed(2)}px)` : undefined,
      }}
    >
      <div
        style={{
          position: "relative",
          borderRadius: 34,
          padding: `44px ${PAD_X}px 46px`,
          background: `linear-gradient(180deg, ${rgba("#FFFFFF", 0.06)}, ${rgba("#FFFFFF", 0)}), ${cardColor}`,
          boxShadow: cardShadow(pose.height),
          transformOrigin: "50% 100%",
          transform: `scale(${pose.squashX.toFixed(4)}, ${pose.squashY.toFixed(4)})`,
          fontFamily: interStack,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 120,
            right: 120,
            top: 0,
            height: 2,
            background: `linear-gradient(90deg, ${rgba(burstColor, 0)}, ${rgba(burstColor, 0.8)}, ${rgba(burstColor, 0)})`,
          }}
        />
        <div
          style={{
            position: "relative",
            fontSize: size,
            fontWeight: 900,
            lineHeight: 1,
            letterSpacing: "-0.05em",
            fontVariantNumeric: "tabular-nums",
            whiteSpace: "nowrap",
            color: numberColor,
            transform: `scale(${follow.numberScale.toFixed(4)})`,
          }}
        >
          {number}
          <div
            style={{
              position: "absolute",
              left: 6,
              right: 6,
              bottom: -26,
              height: 10,
              borderRadius: 5,
              background: burstColor,
              transformOrigin: "0 50%",
              transform: `scaleX(${follow.underline.toFixed(4)})`,
              boxShadow: `0 0 18px ${rgba(burstColor, 0.6)}`,
            }}
          />
        </div>
        {label ? (
          <div
            style={{
              marginTop: 50,
              fontSize: 52,
              fontWeight: 600,
              lineHeight: 1.15,
              letterSpacing: "-0.02em",
              color: rgba(numberColor, 0.72),
              opacity: follow.labelOpacity,
              transform: `scale(${follow.labelScale.toFixed(4)})`,
            }}
          >
            {label}
          </div>
        ) : null}
      </div>
    </div>
  );
}
