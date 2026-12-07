"use client";

import { useMemo } from "react";
import type { StyleProps } from "../../format/style-definition";
import { ramp } from "../../runtime/easing";
import { DesignFrame } from "../../runtime/design-frame";
import { useStyleClock } from "../../runtime/style-runtime";
import type { GapDialContentSpecs } from "./content";
import { GROUP } from "./dial-layout";
import { FPS } from "./dial-motion";
import { dialScale } from "./dial-scale";
import { DialGroup } from "./DialGroup";
import { DialScrim } from "./DialScrim";
import type { GapDialOptionSpecs } from "./options";
import { parseBlocks, planRow } from "./row-layout";

const EXIT_S = 0.25;
/** Inside another block's area the dial sits in the middle of a 1080 x 600 stage. */
const SLOT_STAGE = { width: 1080, height: 600, scale: 0.62 };

/**
 * A big dial value ticks up while a row of word blocks is pushed apart by
 * that same value, spacing marks stretching between them, then everything
 * springs into place on the end value. For "I turned up X" moments.
 */
export function GapDial({
  options,
  content,
  placement,
}: StyleProps<GapDialOptionSpecs, GapDialContentSpecs>) {
  const { time, durationS } = useStyleClock();
  const words = useMemo(() => parseBlocks(content.blocks), [content.blocks]);
  const plan = useMemo(() => planRow(words), [words]);
  const scale = useMemo(
    () => dialScale(content.from, content.to),
    [content.from, content.to],
  );
  if (words.length < 2) return null;
  const fade = Math.min(1, Math.max(0, (durationS - time) / EXIT_S));
  if (fade <= 0) return null;
  const frame = time * FPS;
  const look = { blockColor: options.blockColor, accent: options.accent };
  const group = (top: number) => (
    <DialGroup
      frame={frame}
      top={top}
      label={content.label.trim()}
      unit={content.unit.trim()}
      words={words}
      scale={scale}
      plan={plan}
      look={look}
    />
  );

  if (placement === "slot") {
    return (
      <div
        style={{
          position: "relative",
          flex: "none",
          width: SLOT_STAGE.width,
          height: SLOT_STAGE.height,
          transform: `scale(${SLOT_STAGE.scale})`,
          overflow: "hidden",
          opacity: fade,
        }}
      >
        {group((SLOT_STAGE.height - GROUP.height) / 2)}
      </div>
    );
  }
  const top = options.centerY - GROUP.height / 2;
  return (
    <DesignFrame style={{ opacity: fade }}>
      <DialScrim top={top} opacity={ramp(frame, 0, 12)} />
      {group(top)}
    </DesignFrame>
  );
}
