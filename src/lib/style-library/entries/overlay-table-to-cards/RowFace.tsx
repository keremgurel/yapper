"use client";

import type { ReactNode } from "react";
import { interStack } from "../../shared/ink";
import { rgba } from "../../shared/rgba";
import { INNER_W, ROW_H } from "./checklist-layout";
import type { ChecklistRow } from "./parse-rows";

/**
 * What a row shows: its tick box, the title and the tag at the end. Laid out
 * at the row's own size, so the same face lifts off the list unchanged.
 */
export function RowFace({
  row,
  ink,
  check,
  struck = false,
}: {
  row: ChecklistRow;
  ink: string;
  check: ReactNode;
  /** Crossed out, for the place a row left behind. */
  struck?: boolean;
}) {
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: INNER_W,
        height: ROW_H,
        padding: "0 24px 0 16px",
        boxSizing: "border-box",
        display: "flex",
        alignItems: "center",
        gap: 20,
        fontFamily: interStack,
      }}
    >
      {check}
      <span
        style={{
          flex: 1,
          fontSize: 30,
          fontWeight: 600,
          letterSpacing: "-0.02em",
          color: ink,
          whiteSpace: "nowrap",
          overflow: "hidden",
          textOverflow: "ellipsis",
          textDecoration: struck ? "line-through" : undefined,
          textDecorationThickness: 2,
        }}
      >
        {row.title}
      </span>
      {row.tag ? (
        <span style={{ fontSize: 24, fontWeight: 500, color: rgba(ink, 0.55) }}>
          {row.tag}
        </span>
      ) : null}
    </div>
  );
}
