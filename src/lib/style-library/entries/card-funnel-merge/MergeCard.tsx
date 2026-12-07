"use client";

import { interStack } from "../../shared/ink";
import { lerp } from "../../runtime/easing";
import { MERGE } from "./funnel-geometry";
import type { FunnelFrame } from "./funnel-motion";
import { mixHex, type Ink } from "./palette";

const BADGE = 92;
export const CARD = { width: 760, height: 290 } as const;

const resultSize = (text: string) =>
  Math.min(150, (CARD.width - 90) / Math.max(1, Array.from(text).length * 0.6));

/**
 * The merge point: an opaque disc that covers the curve ends, pulses once
 * when the last source is swallowed, then opens into the result card with
 * the big result and a label that inks in word by word.
 */
export function MergeCard({
  motion,
  result,
  label,
  surface,
  accent,
  ink,
}: {
  motion: FunnelFrame;
  result: string;
  label: string;
  surface: string;
  accent: string;
  ink: Ink;
}) {
  const r = motion.resolve;
  const w = lerp(BADGE, CARD.width, r);
  const h = lerp(BADGE, CARD.height, r);
  const words = label.split(/\s+/).filter(Boolean);
  const step = 0.78 / Math.max(1, words.length);

  return (
    <>
      <div
        style={{
          position: "absolute",
          left: MERGE.x - BADGE / 2,
          top: MERGE.y - BADGE / 2,
          width: BADGE,
          height: BADGE,
          borderRadius: "50%",
          border: `3px solid ${accent}`,
          boxSizing: "border-box",
          transform: `scale(${lerp(1, 2.1, motion.ripple).toFixed(4)})`,
          opacity:
            motion.ripple > 0 && motion.ripple < 1
              ? (1 - motion.ripple) * 0.55
              : 0,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: MERGE.x - w / 2,
          top: MERGE.y - h / 2,
          width: w,
          height: h,
          borderRadius: lerp(BADGE / 2, 40, r),
          background: surface,
          border: `1px solid ${ink.line}`,
          boxSizing: "border-box",
          boxShadow:
            "0 24px 60px -20px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.7)",
          opacity: motion.badgeIn,
          transform: `scale(${motion.badgeScale.toFixed(4)})`,
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: interStack,
        }}
      >
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            width: 26,
            height: 26,
            margin: -13,
            borderRadius: "50%",
            background: accent,
            opacity: 1 - r,
          }}
        />
        <div
          style={{
            fontSize: resultSize(result),
            fontWeight: 800,
            lineHeight: 1,
            letterSpacing: "-0.045em",
            color: ink.text,
            whiteSpace: "nowrap",
            opacity: motion.resultIn,
            transform: `scale(${lerp(0.86, 1, motion.resultIn).toFixed(4)})`,
          }}
        >
          {result}
        </div>
        {words.length > 0 ? (
          <div
            style={{
              marginTop: 18,
              display: "flex",
              gap: 10,
              whiteSpace: "nowrap",
              fontSize: 36,
              fontWeight: 600,
              letterSpacing: "-0.015em",
              opacity: motion.labelShow,
              transform: `translateY(${((1 - motion.labelShow) * 16).toFixed(2)}px)`,
            }}
          >
            {words.map((word, i) => {
              const q = Math.min(
                1,
                Math.max(0, (motion.labelInk - i * step) / (step * 1.5)),
              );
              return (
                <span key={i} style={{ color: mixHex(ink.dim, ink.text, q) }}>
                  {word}
                </span>
              );
            })}
          </div>
        ) : null}
      </div>
    </>
  );
}
