"use client";

import { useMemo } from "react";
import type { StyleProps } from "../../format/style-definition";
import { DESIGN_FRAME, DesignFrame } from "../../runtime/design-frame";
import { useStyleClock } from "../../runtime/style-runtime";
import {
  blindsTimeline,
  faceVisible,
  FPS,
  pushScale,
  slatAngle,
} from "./blinds-motion";
import type { BlindsContentSpecs } from "./content";
import type { BlindsOptionSpecs } from "./options";
import { Slat } from "./Slat";
import { TitlePage } from "./TitlePage";

/**
 * A transition over a cut: slats across the frame flip shut in a wave,
 * hold with an optional title, then flip open again onto the take.
 */
export function Blinds({
  options,
  content,
}: StyleProps<BlindsOptionSpecs, BlindsContentSpecs>) {
  const { time, durationS } = useStyleClock();
  const count = Math.round(Math.min(16, Math.max(8, options.slats)));
  const timeline = useMemo(
    () => blindsTimeline(count, durationS),
    [count, durationS],
  );
  const f = time * FPS;
  const angles = Array.from({ length: count }, (_, i) =>
    slatAngle(f, i, timeline),
  );
  if (!angles.some(faceVisible)) return null;

  const height = DESIGN_FRAME.height / count;
  const page = (
    <TitlePage
      title={content.title.trim()}
      slatColor={options.slatColor}
      titleColor={options.titleColor}
    />
  );

  return (
    <DesignFrame>
      <div
        style={{
          position: "absolute",
          inset: 0,
          perspective: 1900,
          perspectiveOrigin: "50% 50%",
          transform: `scale(${pushScale(f, timeline).toFixed(5)})`,
        }}
      >
        {angles.map((angle, i) =>
          faceVisible(angle) ? (
            <Slat
              key={i}
              top={i * height}
              height={height}
              angle={angle}
              page={page}
            />
          ) : null,
        )}
      </div>
    </DesignFrame>
  );
}
