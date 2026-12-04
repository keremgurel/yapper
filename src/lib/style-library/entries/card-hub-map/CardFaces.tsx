"use client";

import type { CSSProperties } from "react";
import { interStack } from "../../shared/ink";
import { rgba } from "../../shared/rgba";
import { HUB } from "./hub-geometry";
import { cardInk } from "./palette";

/** The card's shell: hairline, a lit top edge, a deep shadow and a violet glow that rises with the flash and the breathing. */
const shell = (card: string, glow: number): CSSProperties => ({
  position: "absolute",
  inset: 0,
  borderRadius: 26,
  background: card,
  boxSizing: "border-box",
  overflow: "hidden",
  fontFamily: interStack,
  padding: "30px 32px",
  backfaceVisibility: "hidden",
  boxShadow: [
    "inset 0 1px 0 rgba(255,255,255,0.9)",
    "0 0 0 1px rgba(255,255,255,0.4)",
    "0 30px 70px -20px rgba(0,0,0,0.8)",
    `0 0 ${50 + glow * 90}px rgba(236,226,255,${(0.1 + glow * 0.45).toFixed(3)})`,
    `0 0 ${110 + glow * 100}px rgba(176,110,255,${(0.16 + glow * 0.28).toFixed(3)})`,
  ].join(", "),
});

const bar = (width: string, color: string, top = 14): CSSProperties => ({
  marginTop: top,
  height: 12,
  width,
  borderRadius: 6,
  background: color,
});

/** The page that flips away: its title over a few lines of grey text. */
export function OldPage({
  title,
  card,
  glow,
}: {
  title: string;
  card: string;
  glow: number;
}) {
  const ink = cardInk(card);
  return (
    <div style={shell(card, glow)}>
      <div
        style={{
          fontSize: 38,
          fontWeight: 800,
          letterSpacing: "-0.03em",
          lineHeight: 1.05,
          color: ink.text,
          display: "-webkit-box",
          WebkitLineClamp: 2,
          WebkitBoxOrient: "vertical",
          overflow: "hidden",
        }}
      >
        {title || " "}
      </div>
      <div style={bar("100%", ink.faint, 20)} />
      <div style={bar("92%", ink.faint)} />
      <div style={bar("58%", ink.faint)} />
    </div>
  );
}

/**
 * The new side: the hub's name, and a count of connected apps whose dot
 * lights when the pipes arrive. Pre-turned 180 degrees so it reads the right
 * way round when the flip ends.
 */
export function HubPage({
  title,
  count,
  connected,
  card,
  tint,
  glow,
}: {
  title: string;
  count: number;
  connected: number;
  card: string;
  tint: string;
  glow: number;
}) {
  const ink = cardInk(card);
  return (
    <div
      style={{
        ...shell(card, glow),
        transform: "rotateY(180deg)",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      <div
        style={{
          fontSize: 46,
          fontWeight: 800,
          letterSpacing: "-0.035em",
          lineHeight: 1.02,
          color: ink.text,
          display: "-webkit-box",
          WebkitLineClamp: 2,
          WebkitBoxOrient: "vertical",
          overflow: "hidden",
          maxHeight: HUB.height - 100,
        }}
      >
        {title}
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          fontSize: 24,
          fontWeight: 600,
          color: ink.muted,
        }}
      >
        <span
          style={{
            width: 14,
            height: 14,
            borderRadius: 7,
            background: connected > 0 ? tint : ink.faint,
            boxShadow: `0 0 ${(14 * connected).toFixed(1)}px ${rgba(tint, 0.9 * connected)}`,
          }}
        />
        {count} connected
      </div>
    </div>
  );
}
