"use client";

import { ramp } from "../../runtime/easing";
import { rgba } from "../../shared/rgba";
import {
  INNER_W,
  INNER_X,
  ROW_H,
  ROW_RADIUS,
  rowTop,
} from "./checklist-layout";
import { easeSnappy } from "./eases";
import type { ChecklistRow } from "./parse-rows";
import { RowFace } from "./RowFace";
import { TickBox } from "./TickBox";

/**
 * A row in its place on the list. It slides in, its box ticks, and once it
 * has flown its place collapses into a dashed outline with the title crossed
 * out, so the list shows where the card came from.
 */
export function ListRow({
  row,
  index,
  frame,
  tickAt,
  flyAt,
  slideX,
  surface,
  ink,
  accent,
}: {
  row: ChecklistRow;
  index: number;
  frame: number;
  tickAt: number;
  flyAt: number;
  /** The panel's own slide, so the row moves with it. */
  slideX: number;
  surface: string;
  ink: string;
  accent: string;
}) {
  const enter = ramp(frame, 6 + index * 2.5, 16, easeSnappy);
  const gone = frame >= flyAt;
  const ghost = ramp(frame, flyAt + 4, 10);
  const ticked = frame >= tickAt;
  return (
    <div
      style={{
        position: "absolute",
        left: INNER_X,
        top: rowTop(index),
        width: INNER_W,
        height: ROW_H,
        opacity: enter,
        transform: `translateX(${(slideX + (1 - enter) * 40).toFixed(2)}px)`,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: ROW_RADIUS,
          border: `2px dashed ${rgba(accent, 0.5)}`,
          background: rgba(accent, 0.06),
          boxSizing: "border-box",
          opacity: ghost,
        }}
      >
        <div style={{ opacity: 0.42 }}>
          <RowFace
            row={row}
            ink={ink}
            struck
            check={
              <TickBox frame={frame} at={tickAt} accent={accent} ink={ink} />
            }
          />
        </div>
      </div>
      {gone ? null : (
        <div
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: ROW_RADIUS,
            overflow: "hidden",
            boxSizing: "border-box",
            background: surface,
            border: `1.5px solid ${ticked ? rgba(accent, 0.5) : rgba(ink, 0.08)}`,
            boxShadow: ticked ? `0 0 0 3px ${rgba(accent, 0.12)}` : undefined,
          }}
        >
          <RowFace
            row={row}
            ink={ink}
            check={
              <TickBox frame={frame} at={tickAt} accent={accent} ink={ink} />
            }
          />
        </div>
      )}
    </div>
  );
}
