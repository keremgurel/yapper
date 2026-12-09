import type { CSSProperties } from "react";
import { PAPER } from "./paper";

/** The publisher row: a letter badge, the publisher's name and the date on the right. */
export function CardHeader({
  publisher,
  date,
  style,
}: {
  publisher: string;
  date: string;
  style: CSSProperties;
}) {
  const letter = publisher.trim().charAt(0).toUpperCase();
  return (
    <div
      style={{
        ...style,
        display: "flex",
        alignItems: "center",
        gap: 20,
        fontSize: 40,
        lineHeight: 1.1,
      }}
    >
      {letter ? (
        <div
          style={{
            width: 64,
            height: 64,
            borderRadius: 16,
            flexShrink: 0,
            background: PAPER.ink,
            color: PAPER.face,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 38,
            fontWeight: 800,
            letterSpacing: "-0.04em",
          }}
        >
          {letter}
        </div>
      ) : null}
      <div
        style={{
          flex: 1,
          minWidth: 0,
          fontWeight: 700,
          letterSpacing: "-0.02em",
          color: PAPER.ink,
          whiteSpace: "nowrap",
          overflow: "hidden",
          textOverflow: "ellipsis",
        }}
      >
        {publisher}
      </div>
      {date ? (
        <div
          style={{
            flexShrink: 0,
            fontWeight: 500,
            letterSpacing: "-0.01em",
            color: PAPER.muted,
          }}
        >
          {date}
        </div>
      ) : null}
    </div>
  );
}
