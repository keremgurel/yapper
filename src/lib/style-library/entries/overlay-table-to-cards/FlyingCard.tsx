"use client";

import { rgba } from "../../shared/rgba";
import { CardFace } from "./CardFace";
import type { CardPose } from "./card-pose";
import { DirectionalBlur } from "./DirectionalBlur";
import { mixColor } from "./paint";
import type { ChecklistRow } from "./parse-rows";
import { RowFace } from "./RowFace";
import { TickBox } from "./TickBox";

/** Two soft shadows whose spread follows how high the piece is. */
const liftShadow = (elevation: number) =>
  `0 ${(elevation * 0.4).toFixed(1)}px ${(elevation * 1.1).toFixed(1)}px rgba(0,0,0,0.32), 0 ${(elevation * 0.1).toFixed(1)}px ${(elevation * 0.3).toFixed(1)}px rgba(0,0,0,0.24)`;

export interface FlyingCardColors {
  rowSurface: string;
  rowInk: string;
  card: string;
  cardInk: string;
  accent: string;
}

/**
 * The one piece that leaves the list: a row that lifts, flies its arc and
 * becomes a card on the way. Its colour, corners and size move together
 * while the row face fades out before the card face fades in.
 */
export function FlyingCard({
  row,
  index,
  count,
  frame,
  tickAt,
  pose,
  colors,
}: {
  row: ChecklistRow;
  index: number;
  count: number;
  frame: number;
  tickAt: number;
  pose: CardPose;
  colors: FlyingCardColors;
}) {
  return (
    <DirectionalBlur vx={pose.vx} vy={pose.vy}>
      <div
        style={{
          position: "absolute",
          left: pose.left,
          top: pose.top,
          width: pose.w,
          height: pose.h,
          transform: `rotate(${pose.rotateDeg.toFixed(3)}deg) scaleY(${pose.scaleY.toFixed(4)})`,
          transformOrigin: "50% 100%",
          borderRadius: pose.radius,
          overflow: "hidden",
          boxSizing: "border-box",
          background: mixColor(colors.rowSurface, colors.card, pose.morph),
          border: `1.5px solid ${rgba(colors.accent, 0.5 * (1 - pose.cardOpacity))}`,
          boxShadow: liftShadow(pose.elevation),
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 0,
            height: 7,
            background: colors.accent,
            opacity: pose.cardOpacity,
          }}
        />
        <div
          style={{ position: "absolute", inset: 0, opacity: pose.rowOpacity }}
        >
          <RowFace
            row={row}
            ink={colors.rowInk}
            check={
              <TickBox
                frame={frame}
                at={tickAt}
                accent={colors.accent}
                ink={colors.rowInk}
              />
            }
          />
        </div>
        <div
          style={{ position: "absolute", inset: 0, opacity: pose.cardOpacity }}
        >
          <CardFace
            row={row}
            index={index}
            count={count}
            ink={colors.cardInk}
            accent={colors.accent}
          />
        </div>
      </div>
    </DirectionalBlur>
  );
}
