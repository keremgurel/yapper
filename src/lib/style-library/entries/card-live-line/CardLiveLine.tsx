"use client";

import { useMemo } from "react";
import type { StyleProps } from "../../format/style-definition";
import { DesignFrame } from "../../runtime/design-frame";
import { useStyleClock } from "../../runtime/style-runtime";
import { buildChart } from "./chart-model";
import type { LiveLineContentSpecs } from "./content";
import {
  heldValue,
  landingState,
  spikeState,
  streamState,
} from "./live-motion";
import { LiveCard } from "./LiveCard";
import type { LiveLineOptionSpecs } from "./options";
import { CARD_H, CARD_W } from "./plot-geometry";
import { formatLike } from "./value-text";

const FPS = 30;
const EXIT_S = 0.25;
/** Inside a split's open area the card is drawn smaller. */
const SLOT_STAGE = { width: CARD_W + 60, height: CARD_H + 60, scale: 0.8 };

/**
 * A live chart on dark glass: the line is written at the right edge while
 * the history flows left, a spike bursts through the middle, and the line
 * stops on the creator's final value. When that value breaks the top of the
 * axis, the axis rescales before the value lands with its tag.
 */
export function CardLiveLine({
  options,
  content,
  placement,
}: StyleProps<LiveLineOptionSpecs, LiveLineContentSpecs>) {
  const { time, durationS } = useStyleClock();
  const chart = useMemo(
    () => buildChart(content.series, content.value),
    [content.series, content.value],
  );
  const fade = Math.min(1, Math.max(0, (durationS - time) / EXIT_S));
  if (fade <= 0) return null;

  const frame = time * FPS;
  const card = (left: number, top: number) => (
    <LiveCard
      chart={chart}
      stream={streamState(frame, chart)}
      spike={spikeState(frame)}
      landing={landingState(frame, chart)}
      colors={{
        card: options.cardColor,
        line: options.lineColor,
        spike: options.spikeColor,
      }}
      label={content.label}
      liveText={formatLike(heldValue(frame, chart), chart.final)}
      finalText={content.value.trim()}
      left={left}
      top={top}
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
          opacity: fade,
        }}
      >
        {card(30, 30)}
      </div>
    );
  }
  return (
    <DesignFrame style={{ opacity: fade }}>
      {card((1080 - CARD_W) / 2, options.centerY - CARD_H / 2)}
    </DesignFrame>
  );
}
