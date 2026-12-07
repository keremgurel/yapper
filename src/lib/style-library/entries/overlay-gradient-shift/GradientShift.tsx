"use client";

import { useMemo } from "react";
import type { StyleProps } from "../../format/style-definition";
import { DesignFrame } from "../../runtime/design-frame";
import { lerp } from "../../runtime/easing";
import { useStyleClock } from "../../runtime/style-runtime";
import { rgba } from "../../shared/rgba";
import { Bloom } from "./Bloom";
import type { GradientShiftContentSpecs } from "./content";
import { FilmGrain } from "./FilmGrain";
import { GradientField } from "./GradientField";
import { gradientAt } from "./gradient-motion";
import { planLines } from "./line-motion";
import { mixHex } from "./mix-hex";
import type { GradientShiftOptionSpecs } from "./options";
import { GRADIENT_PALETTES } from "./palettes";
import { parseLines } from "./parse-lines";
import { slamAt } from "./slam-motion";
import { TitleLine } from "./TitleLine";

const EXIT_S = 0.25;

/**
 * A full-screen living background that eases from a linear sweep to a
 * roaming radial spot to a turning conic ring, with up to three title lines
 * blurring in and out. Light blooms up from below, then the whole frame is
 * slammed to near black and the last line lands.
 */
export function GradientShift({
  options,
  content,
}: StyleProps<GradientShiftOptionSpecs, GradientShiftContentSpecs>) {
  const { time, durationS } = useStyleClock();
  const lines = useMemo(() => parseLines(content.lines), [content.lines]);
  const plans = useMemo(() => planLines(lines), [lines]);
  const fade = Math.min(1, Math.max(0, (durationS - time) / EXIT_S));
  if (fade <= 0) return null;

  const frame = time * 30;
  const palette = GRADIENT_PALETTES[options.palette];
  const state = gradientAt(frame);
  const slam = slamAt(frame);

  return (
    <DesignFrame
      style={{
        opacity: fade,
        background: mixHex(palette.base, palette.slam, slam.flip),
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          opacity: lerp(1, 0.4, slam.flip),
        }}
      >
        <GradientField state={state} palette={palette} />
      </div>
      <Bloom slam={slam} palette={palette} />
      <div
        style={{
          position: "absolute",
          inset: 0,
          opacity: slam.flip,
          background: `radial-gradient(ellipse 90% 45% at 50% 0%, ${rgba(palette.bloom.body, 0.18)} 0%, ${rgba(palette.bloom.body, 0)} 70%), radial-gradient(ellipse 80% 70% at 50% 50%, ${rgba(palette.shade, 0)} 45%, ${rgba(palette.shade, 0.55)} 100%)`,
        }}
      />
      <FilmGrain frame={frame} opacity={palette.grain} />
      {lines.map((line, i) => (
        <TitleLine
          key={i}
          text={line}
          plan={plans[i]}
          frame={frame}
          color={options.titleColor}
          glow={palette.glow}
          shade={palette.shade}
        />
      ))}
    </DesignFrame>
  );
}
