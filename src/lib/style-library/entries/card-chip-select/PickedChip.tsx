"use client";

import { interStack } from "../../shared/ink";
import { rgba } from "../../shared/rgba";
import { CHIP_FONT, CHIP_H, type ChipBox } from "./chip-layout";
import type { PickedPose } from "./chip-motion";
import {
  chipFace,
  chipLine,
  inkOn,
  mixColor,
  shade,
  softShadow,
} from "./chip-paint";

/**
 * The picked option: one grey press frame, a linear turn to the picked colour
 * with a tick growing in, a faint glow beneath, then the move up to the
 * centre line. `dx`/`dy` carry it from its place in the grid.
 */
export function PickedChip({
  label,
  box,
  rise,
  pose,
  dx,
  dy,
  chipColor,
  pickedColor,
  glow,
}: {
  label: string;
  box: ChipBox;
  rise: number;
  pose: PickedPose;
  dx: number;
  dy: number;
  chipColor: string;
  pickedColor: string;
  glow: string;
}) {
  const { dark } = pose;
  const top = mixColor(dark, shade(chipColor, 0.06), shade(pickedColor, 0.08));
  const bottom = mixColor(dark, shade(chipColor, -0.04), pickedColor);
  return (
    <div
      style={{
        position: "absolute",
        left: box.x,
        top: box.y + (1 - rise) * 30,
        width: box.width,
        height: CHIP_H,
        opacity: rise,
        transform: `translate(${dx.toFixed(2)}px, ${dy.toFixed(2)}px) scale(${pose.scale.toFixed(4)})`,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: -120,
          right: -120,
          top: CHIP_H * 0.35,
          height: CHIP_H * 1.3,
          background: `radial-gradient(ellipse 50% 50% at 50% 50%, ${rgba(glow, 0.32 * dark * (1 - 0.5 * pose.lift))} 0%, transparent 70%)`,
          filter: "blur(6px)",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          boxSizing: "border-box",
          borderRadius: CHIP_H / 2,
          overflow: "hidden",
          background:
            dark > 0
              ? `linear-gradient(180deg, ${top}, ${bottom})`
              : chipFace(chipColor),
          border: `1px solid ${dark > 0 ? rgba(pickedColor, 0.1 + 0.9 * dark) : chipLine(chipColor)}`,
          boxShadow: `inset 0 1px 0 ${rgba("#FFFFFF", 0.9 - 0.75 * dark)}, ${softShadow(pose.elevation, 1.6 + 0.9 * dark)}`,
          display: "grid",
          placeItems: "center",
          fontFamily: interStack,
          fontSize: CHIP_FONT,
          fontWeight: 600,
          letterSpacing: "-0.01em",
          color: mixColor(dark, inkOn(chipColor), inkOn(pickedColor)),
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "rgba(120,128,146,0.5)",
            opacity: pose.flash,
          }}
        />
        <span
          style={{
            position: "relative",
            display: "flex",
            alignItems: "center",
            gap: 14,
            whiteSpace: "nowrap",
          }}
        >
          <svg
            width={30}
            height={30}
            viewBox="0 0 18 18"
            style={{ marginLeft: -12 * dark, width: 30 * dark, opacity: dark }}
            aria-hidden
          >
            <path
              d="M3.5 9.5 L7.3 13 L14.5 5"
              stroke={inkOn(pickedColor)}
              strokeWidth="2.4"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          {label}
        </span>
      </div>
    </div>
  );
}
