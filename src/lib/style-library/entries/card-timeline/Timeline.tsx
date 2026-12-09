"use client";

import { useMemo } from "react";
import type { StyleProps } from "../../format/style-definition";
import { clamp01 } from "../../runtime/easing";
import { DesignFrame } from "../../runtime/design-frame";
import { presence } from "../../runtime/presence";
import { useStyleClock } from "../../runtime/style-runtime";
import { interStack } from "../../shared/ink";
import type { TimelineContentSpecs } from "./content";
import type { TimelineOptionSpecs } from "./options";
import { CENTER_X, STOP_ROOM } from "./panel-geometry";
import { dateSize, parseStops } from "./parse-stops";
import { StopMarker } from "./StopMarker";
import {
  cameraX,
  cardPose,
  lineHead,
  SPACING,
  stepS,
  stopState,
} from "./timeline-motion";
import { TimelinePanel } from "./TimelinePanel";
import { Track } from "./Track";

const EXIT_S = 0.3;

/**
 * A story in dates: a dark glass card on the chest where a line draws from
 * stop to stop and the view pans along with it. Each stop pops up as the
 * line reaches it and is lit in the accent while it is the current one.
 */
export function Timeline({
  options,
  content,
}: StyleProps<TimelineOptionSpecs, TimelineContentSpecs>) {
  const { time, durationS } = useStyleClock();
  const stops = useMemo(() => parseStops(content.stops), [content.stops]);
  const shown = presence(time, durationS, 0, EXIT_S);
  if (shown <= 0 || stops.length === 0) return null;

  const n = stops.length;
  const step = stepS(durationS, n);
  const camera = cameraX(time, n, step);
  const head = lineHead(time, n, step);
  const toCard = (x: number) => CENTER_X + x - camera;
  const nearest = Math.round(head / SPACING) * SPACING;
  const size = Math.min(...stops.map((s) => dateSize(s.date, STOP_ROOM - 20)));

  return (
    <DesignFrame style={{ opacity: shown, fontFamily: interStack }}>
      <TimelinePanel
        centerY={options.centerY}
        pose={cardPose(time)}
        accent={options.accent}
      >
        <Track
          from={-SPACING * 1.3}
          to={(n - 1) * SPACING + SPACING * 1.3}
          head={head}
          tip={clamp01(Math.abs(head - nearest) / 40)}
          toCard={toCard}
          accent={options.accent}
        />
        {stops.map((stop, i) => {
          const state = stopState(time, i, n, step);
          if (state.reveal <= 0 && state.pop <= 0) return null;
          return (
            <StopMarker
              key={i}
              stop={stop}
              x={toCard(i * SPACING)}
              state={state}
              dateSize={size}
              accent={options.accent}
            />
          );
        })}
      </TimelinePanel>
    </DesignFrame>
  );
}
