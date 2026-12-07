"use client";

import { ramp } from "../../runtime/easing";
import { interStack } from "../../shared/ink";
import { rgba } from "../../shared/rgba";
import { GROUP } from "./dial-layout";
import { snappy } from "./dial-motion";
import { mixHex, SELECT_WHITE } from "./dial-paint";

/**
 * The eyebrow label and the big number. The number rises from behind a line,
 * warms to the accent while the dial turns and cools back to white after.
 */
export function DialReadout({
  frame,
  label,
  shown,
  unit,
  chars,
  heat,
  pulse,
  accent,
}: {
  frame: number;
  label: string;
  shown: string;
  unit: string;
  chars: number;
  heat: number;
  pulse: number;
  accent: string;
}) {
  const eyebrow = ramp(frame, 4, 18, snappy);
  const rise = ramp(frame, 8, 18, snappy);
  const shadow = "0 2px 18px rgba(0,0,0,0.45)";
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: GROUP.eyebrowY,
          textAlign: "center",
          opacity: eyebrow,
          fontFamily: interStack,
          fontSize: 26,
          fontWeight: 600,
          textTransform: "uppercase",
          letterSpacing: `${(0.24 + (1 - eyebrow) * 0.4).toFixed(3)}em`,
          color: rgba(SELECT_WHITE, 0.78),
          textShadow: shadow,
          whiteSpace: "nowrap",
        }}
      >
        {label}
      </div>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: GROUP.numberY,
          height: GROUP.numberH,
          overflow: "hidden",
          display: "flex",
          justifyContent: "center",
          alignItems: "flex-end",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "baseline",
            gap: 16,
            transform: `translateY(${((1 - rise) * 105).toFixed(2)}%)`,
            fontFamily: interStack,
            fontVariantNumeric: "tabular-nums",
          }}
        >
          <span
            style={{
              display: "inline-block",
              minWidth: `${(chars * 0.6).toFixed(2)}em`,
              textAlign: unit ? "right" : "center",
              fontSize: GROUP.numberFont,
              fontWeight: 300,
              lineHeight: 1,
              letterSpacing: "-0.05em",
              color: mixHex(SELECT_WHITE, accent, heat),
              transform: `scale(${pulse.toFixed(4)})`,
              transformOrigin: "100% 80%",
              textShadow:
                heat > 0.05
                  ? `${shadow}, 0 0 ${(36 * heat).toFixed(1)}px ${rgba(accent, 0.35 * heat)}`
                  : shadow,
            }}
          >
            {shown}
          </span>
          {unit ? (
            <span
              style={{
                fontSize: 44,
                fontWeight: 500,
                color: rgba(SELECT_WHITE, 0.6),
                textShadow: shadow,
                whiteSpace: "nowrap",
              }}
            >
              {unit}
            </span>
          ) : null}
        </div>
      </div>
    </>
  );
}
