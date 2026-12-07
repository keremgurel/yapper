"use client";

import { interStack } from "../../shared/ink";
import { rgba } from "../../shared/rgba";
import { CALLOUT_FONT, placeCallout } from "./callout-place";
import type { StopResponse } from "./tour-pointer";

/**
 * One stop's label on the design frame: a stem drops from the stop, then
 * the label springs up off it with the stop's number in front.
 */
export function TourCallout({
  x,
  y,
  index,
  label,
  response,
  accent,
}: {
  x: number;
  y: number;
  index: number;
  label: string;
  response: StopResponse;
  accent: string;
}) {
  const { callout, stem } = response;
  if (!label || (callout <= 0.001 && stem <= 0.001)) return null;
  const box = placeCallout(x, y, label);
  const stemTop = box.below ? y + 26 : box.top + box.height;
  const stemBottom = box.below ? box.top : y - 26;
  const appear = Math.min(1, Math.max(0, callout * 2));
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: x - 2,
          top: stemTop,
          width: 4,
          height: Math.max(0, stemBottom - stemTop),
          borderRadius: 2,
          background: accent,
          transform: `scaleY(${stem.toFixed(4)})`,
          transformOrigin: box.below ? "50% 0%" : "50% 100%",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: box.left,
          top: box.top,
          width: box.width,
          minHeight: box.height,
          boxSizing: "border-box",
          padding: "24px 34px 24px 24px",
          borderRadius: 34,
          background: accent,
          boxShadow: `0 18px 44px ${rgba("#000000", 0.35)}, 0 4px 12px ${rgba(accent, 0.4)}`,
          display: "flex",
          alignItems: "center",
          gap: 20,
          opacity: appear,
          transform: `translateY(${((1 - callout) * (box.below ? 16 : -16)).toFixed(2)}px) scale(${(0.86 + 0.14 * callout).toFixed(4)})`,
          transformOrigin: box.below ? "50% 0%" : "50% 100%",
          fontFamily: interStack,
        }}
      >
        <div
          style={{
            flex: "none",
            width: 50,
            height: 50,
            borderRadius: 25,
            background: "#FFFFFF",
            color: accent,
            fontSize: 28,
            fontWeight: 800,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {index + 1}
        </div>
        <div
          style={{
            flex: 1,
            fontSize: CALLOUT_FONT,
            fontWeight: 700,
            lineHeight: 1.15,
            letterSpacing: "-0.02em",
            color: "#FFFFFF",
            textAlign: "left",
          }}
        >
          {label}
        </div>
      </div>
    </>
  );
}
