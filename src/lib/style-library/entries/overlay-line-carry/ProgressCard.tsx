"use client";

import { springAt } from "../../runtime/spring";
import { interStack } from "../../shared/ink";
import { rgba } from "../../shared/rgba";
import { inkOn } from "./card-ink";
import { BAR, CARD, FPS, FRAMES } from "./carry-motion";
import { ResultMedia } from "./ResultMedia";

const CHECK = { damping: 14, stiffness: 220 };
/** The bar's top inside the card. Its fill is the line itself, drawn above the card. */
const BAR_TOP = CARD.height - CARD.below - 4;

/**
 * Scene A: a progress card. The step, a big percentage counting with the
 * line, and an empty track the line fills. When the bar is full a check pops
 * in, which is the line's reason to leave the card.
 */
export function ProgressCard({
  frame,
  percent,
  lineY,
  label,
  media,
  cardColor,
  penColor,
}: {
  frame: number;
  percent: number;
  lineY: number;
  label: string;
  media: string | null;
  cardColor: string;
  penColor: string;
}) {
  const text = inkOn(cardColor);
  const done = percent >= 99.95;
  const check = springAt(
    (frame - FRAMES.barStart - FRAMES.barFrames) / FPS,
    CHECK,
  );

  return (
    <div
      style={{
        position: "absolute",
        left: CARD.x,
        top: lineY - BAR_TOP - 4,
        width: CARD.width,
        height: CARD.height,
        boxSizing: "border-box",
        padding: "34px 44px",
        borderRadius: 28,
        background: rgba(cardColor, 0.9),
        backdropFilter: "blur(20px)",
        boxShadow: `inset 0 1px 0 ${rgba("#FFFFFF", 0.12)}, inset 0 0 0 1px ${rgba(text, 0.1)}, 0 18px 50px rgba(0,0,0,0.35)`,
        fontFamily: interStack,
        color: text,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
        {media ? (
          <div
            style={{
              position: "relative",
              flex: "none",
              width: 112,
              height: 70,
              borderRadius: 10,
              overflow: "hidden",
              boxShadow: `0 0 0 1px ${rgba(text, 0.14)}`,
            }}
          >
            <ResultMedia src={media} />
          </div>
        ) : null}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            fontSize: 34,
            fontWeight: 600,
            letterSpacing: "-0.01em",
            color: done ? penColor : rgba(text, 0.62),
          }}
        >
          {done ? (
            <svg
              width={34}
              height={34}
              viewBox="0 0 30 30"
              style={{ transform: `scale(${check.toFixed(3)})` }}
            >
              <circle cx={15} cy={15} r={15} fill={penColor} />
              <path
                d="M8.5 15.5 13 20l8.5-9"
                stroke="#FFFFFF"
                strokeWidth={3.2}
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          ) : null}
          {done ? label : `${label}…`}
        </div>
      </div>
      <div
        style={{
          marginTop: 10,
          fontSize: 130,
          fontWeight: 800,
          lineHeight: 0.92,
          letterSpacing: "-0.045em",
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {Math.round(percent)}
        <span
          style={{
            fontSize: 56,
            fontWeight: 600,
            marginLeft: 6,
            color: rgba(text, 0.5),
          }}
        >
          %
        </span>
      </div>
      <div
        style={{
          position: "absolute",
          left: BAR.x0 - CARD.x,
          top: BAR_TOP,
          width: BAR.length,
          height: 8,
          background: rgba(text, 0.14),
        }}
      />
    </div>
  );
}
