"use client";

import { interStack } from "../../shared/ink";
import { rgba } from "../../shared/rgba";
import { LABEL_HEIGHT, LABEL_PAD_X, LABEL_SIZE } from "./label-place";

/**
 * The few words next to the loop, on a pill of the same ink. They ink in the
 * way the recipe's card content does: out of a blur, rising 14 px.
 */
export function TraceLabel({
  text,
  centerX,
  top,
  progress,
  ink,
  color,
}: {
  text: string;
  centerX: number;
  top: number;
  progress: number;
  ink: string;
  color: string;
}) {
  if (progress <= 0) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: centerX,
        top,
        height: LABEL_HEIGHT,
        maxWidth: 940,
        boxSizing: "border-box",
        padding: `0 ${LABEL_PAD_X}px`,
        display: "flex",
        alignItems: "center",
        whiteSpace: "nowrap",
        overflow: "hidden",
        borderRadius: LABEL_HEIGHT / 2,
        background: ink,
        boxShadow: `0 10px 28px ${rgba("#000000", 0.28)}, 0 2px 6px ${rgba("#000000", 0.2)}`,
        fontFamily: interStack,
        fontSize: LABEL_SIZE,
        fontWeight: 800,
        letterSpacing: "-0.02em",
        color,
        opacity: progress,
        transform: `translate(-50%, ${((1 - progress) * 14).toFixed(2)}px)`,
        filter:
          progress < 1
            ? `blur(${((1 - progress) * 6).toFixed(2)}px)`
            : undefined,
      }}
    >
      {text}
    </div>
  );
}
