"use client";

import { interStack } from "../../shared/ink";
import type { RowPose } from "./list-motion";
import type { ListItemText } from "./parse-items";
import { RowSheen } from "./RowSheen";
import type { RowColors } from "./surface";

/**
 * One row at its pose: a number chip, the label and an optional detail on
 * the right. Scale leads the move, from 30% across so the row grows from its
 * start rather than its middle.
 */
export function RevealRow({
  item,
  index,
  pose,
  colors,
  highlighted,
  top,
  width,
  height,
  labelPx,
}: {
  item: ListItemText;
  index: number;
  pose: RowPose;
  colors: RowColors;
  highlighted: boolean;
  top: number;
  width: number;
  height: number;
  labelPx: number;
}) {
  if (pose.opacity <= 0) return null;
  const chip = Math.round(height * 0.61);
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top,
        width,
        height,
        borderRadius: 24,
        boxSizing: "border-box",
        display: "flex",
        alignItems: "center",
        gap: 26,
        padding: "0 34px 0 18px",
        background: colors.background,
        boxShadow: colors.shadow,
        opacity: pose.opacity,
        filter:
          pose.blurPx > 0.3 ? `blur(${pose.blurPx.toFixed(2)}px)` : undefined,
        transform: `translateY(${pose.y.toFixed(2)}px) scale(${pose.scale.toFixed(4)})`,
        transformOrigin: "30% 50%",
        overflow: "hidden",
        fontFamily: interStack,
      }}
    >
      {highlighted ? <RowSheen progress={pose.sheen} /> : null}
      <div
        style={{
          width: chip,
          height: chip,
          borderRadius: 16,
          flex: "none",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: colors.chip,
          color: colors.muted,
          fontSize: Math.round(labelPx * 0.62),
          fontWeight: 700,
          fontVariantNumeric: "tabular-nums",
          letterSpacing: "-0.02em",
          transform: `scale(${pose.chipScale.toFixed(4)})`,
          opacity: pose.chipOpacity,
        }}
      >
        {String(index + 1).padStart(2, "0")}
      </div>
      <div
        style={{
          flex: "1 1 auto",
          minWidth: 0,
          fontSize: labelPx,
          fontWeight: highlighted ? 700 : 600,
          letterSpacing: "-0.02em",
          color: colors.ink,
          whiteSpace: "nowrap",
          overflow: "hidden",
          textOverflow: "ellipsis",
        }}
      >
        {item.label}
      </div>
      {item.detail ? (
        <div
          style={{
            flex: "none",
            maxWidth: "40%",
            fontSize: 32,
            fontWeight: 500,
            fontVariantNumeric: "tabular-nums",
            color: colors.muted,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
            opacity: pose.detail,
            transform: `translateX(${((1 - pose.detail) * 14).toFixed(2)}px)`,
          }}
        >
          {item.detail}
        </div>
      ) : null}
    </div>
  );
}
