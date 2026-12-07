"use client";

import { rgba } from "../../shared/rgba";
import {
  CENTER_X,
  RADII,
  SPACING_DEG,
  arcOpacity,
  dialAngle,
  pointerAngle,
  polar,
  scatter,
} from "./dial-motion";

/** A tick every 4 degrees across the whole sweep, longer where a number sits. */
const TICKS = Array.from({ length: 61 }, (_, k) => (k - 30) * 4 - 48);

const fill = { position: "absolute", inset: 0 } as const;

/**
 * The turning face: ticks that turn with the numbers and a pointer that
 * follows at a third of their speed. Both go when the numbers scatter.
 */
export function DialTicks({
  frame,
  cy,
  dialColor,
  accentColor,
}: {
  frame: number;
  cy: number;
  dialColor: string;
  accentColor: string;
}) {
  const turn = dialAngle(frame);
  const hand = pointerAngle(frame);
  const p0 = polar(hand, RADII.pointerInner, cy);
  const p1 = polar(hand, RADII.pointerOuter, cy);
  return (
    <svg
      width={1080}
      height={1920}
      style={{ ...fill, opacity: 1 - scatter(frame) }}
    >
      {TICKS.map((a, k) => {
        const angle = a + turn;
        const seen = arcOpacity(angle);
        if (seen <= 0) return null;
        const major = ((a % SPACING_DEG) + SPACING_DEG) % SPACING_DEG === 0;
        const from = polar(
          angle,
          major ? RADII.tickMajor : RADII.tickMinor,
          cy,
        );
        const to = polar(angle, RADII.tickOuter, cy);
        return (
          <line
            key={k}
            x1={from.x}
            y1={from.y}
            x2={to.x}
            y2={to.y}
            stroke={dialColor}
            strokeOpacity={seen * (major ? 0.75 : 0.32)}
            strokeWidth={major ? 3 : 1.5}
            strokeLinecap="round"
          />
        );
      })}
      <line
        x1={p0.x}
        y1={p0.y}
        x2={p1.x}
        y2={p1.y}
        stroke={accentColor}
        strokeWidth={6}
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * The still hairline arc outside the numbers and the accent marker at its
 * top. It stays at 35% once the numbers have gone, so the line reads as a
 * reading off the dial.
 */
export function DialRim({
  frame,
  cy,
  shown,
  dialColor,
  accentColor,
}: {
  frame: number;
  cy: number;
  shown: number;
  dialColor: string;
  accentColor: string;
}) {
  const r = RADII.hairline;
  const left = polar(-70, r, cy);
  const right = polar(70, r, cy);
  const top = cy - r;
  return (
    <svg
      width={1080}
      height={1920}
      style={{ ...fill, opacity: (1 - scatter(frame) * 0.65) * shown }}
    >
      <path
        d={`M ${left.x} ${left.y} A ${r} ${r} 0 0 1 ${right.x} ${right.y}`}
        fill="none"
        stroke={rgba(dialColor, 0.4)}
        strokeWidth={1.5}
      />
      <path
        d={`M ${CENTER_X - 11} ${top + 7} L ${CENTER_X + 11} ${top + 7} L ${CENTER_X} ${top + 26} Z`}
        fill={accentColor}
      />
    </svg>
  );
}
