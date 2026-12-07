import type { CSSProperties } from "react";
import { interStack } from "../../shared/ink";
import { rgba } from "../../shared/rgba";
import { inkOn, mixHex } from "./colors";
import { CARD_H, CARD_W, cardTitleSize } from "./layout";

/**
 * What is printed on a card: its number, which turns the highlight colour
 * as the card comes to the front, and its title. The same face is drawn on
 * both sides of the card so it never shows mirrored.
 */
export function CardFace({
  index,
  title,
  light,
  depth,
  cardColor,
  highlightColor,
  style,
}: {
  index: number;
  title: string;
  light: number;
  depth: number;
  cardColor: string;
  highlightColor: string;
  style?: CSSProperties;
}) {
  const ink = inkOn(cardColor);
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        width: CARD_W,
        height: CARD_H,
        borderRadius: 24,
        overflow: "hidden",
        boxSizing: "border-box",
        backfaceVisibility: "hidden",
        WebkitBackfaceVisibility: "hidden",
        background: `linear-gradient(165deg, ${mixHex(cardColor, "#FFFFFF", 0.1)} 0%, ${cardColor} 58%, ${mixHex(cardColor, "#000000", 0.35)} 100%)`,
        border: `2px solid ${light > 0.01 ? rgba(highlightColor, 0.3 + 0.65 * light) : "rgba(255,255,255,0.12)"}`,
        boxShadow: `inset 0 1px 0 rgba(255,255,255,0.12), 0 0 ${(46 * light).toFixed(1)}px ${rgba(highlightColor, 0.45 * light)}`,
        fontFamily: interStack,
        padding: "22px 24px 26px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        ...style,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(120% 55% at 30% 0%, rgba(255,255,255,0.09) 0%, rgba(255,255,255,0) 60%)",
        }}
      />
      <div
        style={{
          position: "relative",
          display: "flex",
          justifyContent: "flex-end",
        }}
      >
        <div
          style={{
            width: 14,
            height: 14,
            borderRadius: 7,
            background: light > 0.5 ? highlightColor : ink.rest,
          }}
        />
      </div>
      <div
        style={{
          position: "relative",
          fontSize: 120,
          fontWeight: 800,
          lineHeight: 0.9,
          letterSpacing: "-0.06em",
          fontVariantNumeric: "tabular-nums",
          color: mixHex(ink.rest, highlightColor, light),
        }}
      >
        {String(index + 1).padStart(2, "0")}
      </div>
      <div
        style={{
          position: "relative",
          fontSize: cardTitleSize(title),
          fontWeight: 750,
          lineHeight: 1.05,
          letterSpacing: "-0.025em",
          color: ink.text,
          overflowWrap: "anywhere",
          display: "-webkit-box",
          WebkitLineClamp: 2,
          WebkitBoxOrient: "vertical",
          overflow: "hidden",
        }}
      >
        {title}
      </div>
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "#06070B",
          opacity: Number((0.68 * depth).toFixed(3)),
        }}
      />
    </div>
  );
}
