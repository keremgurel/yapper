"use client";

import { interStack } from "../../shared/ink";
import { rgba } from "../../shared/rgba";
import { CARD_H, cardTitleSize, cardWidth } from "./checklist-layout";
import type { ChecklistRow } from "./parse-rows";

/**
 * What a landed card shows: the tag (or its number) as a chip and the title
 * large under it. Laid out at the card's final size; the flying box crops it.
 */
export function CardFace({
  row,
  index,
  count,
  ink,
  accent,
}: {
  row: ChecklistRow;
  index: number;
  count: number;
  ink: string;
  accent: string;
}) {
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: cardWidth(count),
        height: CARD_H,
        padding: "26px 20px 20px",
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
        gap: 14,
        fontFamily: interStack,
      }}
    >
      <span
        style={{
          alignSelf: "flex-start",
          padding: "5px 12px",
          borderRadius: 99,
          background: rgba(accent, 0.14),
          color: accent,
          fontSize: 20,
          fontWeight: 700,
          letterSpacing: "0.02em",
          whiteSpace: "nowrap",
        }}
      >
        {row.tag || String(index + 1).padStart(2, "0")}
      </span>
      <span
        style={{
          fontSize: cardTitleSize(count),
          fontWeight: 700,
          lineHeight: 1.1,
          letterSpacing: "-0.025em",
          color: ink,
          overflowWrap: "anywhere",
          display: "-webkit-box",
          WebkitLineClamp: 3,
          WebkitBoxOrient: "vertical",
          overflow: "hidden",
        }}
      >
        {row.title}
      </span>
    </div>
  );
}
