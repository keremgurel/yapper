"use client";

import type { ReactNode } from "react";
import { interStack } from "../../shared/ink";
import { rgba } from "../../shared/rgba";
import {
  BOARD_H,
  BOARD_TOP,
  INNER_W,
  INNER_X,
  LIST_LABEL_TOP,
  PANEL_W,
  PANEL_X,
  TITLE_TOP,
} from "./checklist-layout";

/**
 * The dark panel and what never moves on it: the dotted board the cards land
 * on, the title row over it and the small label over the list.
 */
export function ChecklistPanel({
  height,
  slideX,
  opacity,
  color,
  ink,
  title,
  count,
  listTitle,
}: {
  height: number;
  slideX: number;
  opacity: number;
  color: string;
  ink: string;
  title: ReactNode;
  count: ReactNode;
  listTitle: string;
}) {
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: 1080,
        height,
        opacity,
        transform: `translateX(${slideX.toFixed(2)}px)`,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: PANEL_X,
          top: 0,
          width: PANEL_W,
          height,
          borderRadius: 36,
          background: rgba(color, 0.95),
          border: `1px solid ${rgba(ink, 0.08)}`,
          boxSizing: "border-box",
          boxShadow: `inset 0 1px 0 ${rgba(ink, 0.08)}, 0 24px 60px rgba(0,0,0,0.35)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: INNER_X,
          top: BOARD_TOP,
          width: INNER_W,
          height: BOARD_H,
          borderRadius: 22,
          background: rgba(ink, 0.03),
          backgroundImage: `radial-gradient(${rgba(ink, 0.16)} 1.5px, transparent 1.9px)`,
          backgroundSize: "30px 30px",
          backgroundPosition: "15px 15px",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: INNER_X,
          top: TITLE_TOP,
          width: INNER_W,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 24,
        }}
      >
        {title}
        {count}
      </div>
      {listTitle ? (
        <div
          style={{
            position: "absolute",
            left: INNER_X + 4,
            top: LIST_LABEL_TOP,
            fontFamily: interStack,
            fontSize: 22,
            fontWeight: 700,
            letterSpacing: "0.12em",
            textTransform: "uppercase",
            color: rgba(ink, 0.5),
          }}
        >
          {listTitle}
        </div>
      ) : null}
    </div>
  );
}
