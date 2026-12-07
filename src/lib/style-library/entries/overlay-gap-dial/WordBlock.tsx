"use client";

import { useId } from "react";
import { interStack } from "../../shared/ink";
import { rgba } from "../../shared/rgba";
import { DARK_INK, inkOn, PICKED_FILL } from "./dial-paint";
import { ROW } from "./row-layout";

/** The card's sideways blur: half a pixel per pixel moved per frame, at most 9. */
const blurFor = (vx: number) => Math.min(9, Math.abs(vx) * 0.5);

/** One block with a creator's word, blurred sideways by its own speed. */
export function WordBlock({
  word,
  x,
  top,
  width,
  font,
  picked,
  color,
  vx,
  opacity,
  rise,
}: {
  word: string;
  x: number;
  top: number;
  width: number;
  font: number;
  picked: boolean;
  color: string;
  vx: number;
  opacity: number;
  rise: number;
}) {
  const id = `gap-blur-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const blur = blurFor(vx);
  const fill = picked ? PICKED_FILL : color;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top,
        width,
        height: ROW.height,
        opacity,
        transform: `translateY(${rise.toFixed(2)}px)`,
      }}
    >
      {blur > 0.5 ? (
        <svg width={0} height={0} style={{ position: "absolute" }} aria-hidden>
          <filter
            id={id}
            x="-20%"
            y="-10%"
            width="140%"
            height="120%"
            colorInterpolationFilters="sRGB"
          >
            <feGaussianBlur stdDeviation={`${blur.toFixed(2)} 0`} />
          </filter>
        </svg>
      ) : null}
      <div
        style={{
          position: "absolute",
          inset: 0,
          boxSizing: "border-box",
          borderRadius: 20,
          background: fill,
          backgroundImage: picked
            ? "linear-gradient(180deg, rgba(255,255,255,0.6), rgba(0,0,0,0.06))"
            : "linear-gradient(180deg, rgba(255,255,255,0.06), rgba(0,0,0,0.18))",
          border: picked
            ? "1px solid rgba(255,255,255,0.7)"
            : `1px solid ${rgba("#FFFFFF", 0.1)}`,
          boxShadow: `inset 0 1px 0 rgba(255,255,255,${picked ? 1 : 0.1}), 0 14px 32px -10px rgba(0,0,0,0.6)`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 12,
          filter: blur > 0.5 ? `url(#${id})` : undefined,
        }}
      >
        {picked ? (
          <div
            style={{
              width: 10,
              height: 10,
              borderRadius: 99,
              background: DARK_INK,
            }}
          />
        ) : null}
        <span
          style={{
            fontFamily: interStack,
            fontSize: font,
            fontWeight: picked ? 600 : 500,
            color: picked ? DARK_INK : inkOn(color),
            whiteSpace: "nowrap",
          }}
        >
          {word}
        </span>
      </div>
    </div>
  );
}
