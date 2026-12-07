"use client";

import type { CSSProperties } from "react";
import { interStack } from "../../shared/ink";
import { rgba } from "../../shared/rgba";
import { inkOn } from "./palettes";

const ARROW =
  "M0.5 0.5 L0.5 17.2 L4.7 13.4 L7.3 19.5 L10 18.3 L7.4 12.3 L13 12.3 Z";
/** Pixels per arrow unit: about 72 px tall on the 1080 frame. */
const UNIT = 3.4;

/**
 * A named cursor with its tip at the element's top left: a coloured arrow
 * with a white edge and a name tag in the same colour that fades up as the
 * arrow slows down.
 */
export function CrowdCursor({
  name,
  color,
  badge,
  style,
}: {
  name: string;
  color: string;
  badge: number;
  style?: CSSProperties;
}) {
  return (
    <div style={{ position: "absolute", ...style }}>
      <svg
        width={14 * UNIT}
        height={21 * UNIT}
        viewBox="0 0 14 21"
        style={{
          display: "block",
          overflow: "visible",
          filter: "drop-shadow(0 3px 4px rgba(0,0,0,0.35))",
        }}
      >
        <path
          d={ARROW}
          fill={color}
          stroke="#FFFFFF"
          strokeWidth={1.1}
          strokeLinejoin="round"
        />
      </svg>
      <div
        style={{
          position: "absolute",
          left: 9.4 * UNIT,
          top: 17.6 * UNIT,
          whiteSpace: "nowrap",
          background: `linear-gradient(180deg, rgba(255,255,255,0.18), rgba(255,255,255,0) 50%), ${color}`,
          color: inkOn(color),
          borderRadius: "6px 18px 18px 18px",
          padding: "6px 16px 8px",
          fontFamily: interStack,
          fontSize: 28,
          fontWeight: 700,
          letterSpacing: "-0.005em",
          boxShadow: `inset 0 1px 0 rgba(255,255,255,0.3), 0 2px 4px rgba(0,0,0,0.18), 0 8px 22px -6px ${rgba(color, 0.6)}`,
          opacity: badge,
          transform: `translateY(${((1 - badge) * 12).toFixed(2)}px)`,
        }}
      >
        {name}
      </div>
    </div>
  );
}
