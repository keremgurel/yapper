"use client";

import type { ReactNode } from "react";
import { interStack } from "../../shared/ink";
import { rgba } from "../../shared/rgba";
import { CARD, TITLE_SIZE, type CardRect } from "./crowd-layout";

/**
 * The card the typed line lands on. The typist's arrow and the caret hang
 * on a zero-width anchor right after the last typed letter, so the browser's
 * own line breaking moves them with the text.
 */
export function CameoCard({
  rect,
  surface,
  ink,
  header,
  text,
  typed,
  caretColor,
  caretVisible,
  typist,
  enter,
}: {
  rect: CardRect;
  surface: string;
  ink: string;
  header: ReactNode;
  text: string;
  typed: number;
  caretColor: string;
  caretVisible: boolean;
  /** The typist's cursor, placed relative to the insertion point. */
  typist: ReactNode;
  /** 0 to 1, the card's fade up at the start. */
  enter: number;
}) {
  return (
    <div
      style={{
        position: "absolute",
        left: rect.left,
        top: rect.top,
        width: CARD.width,
        height: CARD.height,
        boxSizing: "border-box",
        padding: CARD.pad,
        borderRadius: 32,
        background: `linear-gradient(180deg, ${rgba("#FFFFFF", 0.14)}, ${rgba("#FFFFFF", 0)} 40%), ${surface}`,
        border: `1px solid ${rgba(ink, 0.1)}`,
        boxShadow:
          "inset 0 1px 0 rgba(255,255,255,0.6), 0 2px 6px rgba(0,0,0,0.12), 0 36px 70px -28px rgba(0,0,0,0.55)",
        opacity: enter,
        transform: `translateY(${((1 - enter) * 24).toFixed(2)}px)`,
      }}
    >
      {header}
      <div
        style={{
          marginTop: CARD.gap,
          fontFamily: interStack,
          fontSize: TITLE_SIZE,
          fontWeight: 800,
          lineHeight: 1.08,
          letterSpacing: "-0.025em",
          color: ink,
          minHeight: TITLE_SIZE * 2.16,
        }}
      >
        {text.slice(0, typed)}
        <span
          style={{
            position: "relative",
            display: "inline-block",
            width: 0,
            height: TITLE_SIZE * 0.8,
            verticalAlign: "-0.06em",
          }}
        >
          <span
            style={{
              position: "absolute",
              left: 3,
              top: -4,
              width: 6,
              height: TITLE_SIZE * 0.92,
              borderRadius: 3,
              background: caretColor,
              opacity: caretVisible ? 1 : 0,
            }}
          />
          {typist}
        </span>
      </div>
    </div>
  );
}
