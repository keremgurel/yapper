"use client";

import { useMemo } from "react";
import type { StyleProps } from "../../format/style-definition";
import { DesignFrame } from "../../runtime/design-frame";
import { ramp } from "../../runtime/easing";
import { useStyleClock } from "../../runtime/style-runtime";
import { CameoCard } from "./CameoCard";
import { CardHeader } from "./CardHeader";
import type { CursorCrowdContentSpecs } from "./content";
import {
  cardRect,
  titleAnchor,
  typistFrom,
  watcherPlaces,
} from "./crowd-layout";
import {
  DELAYS,
  FPS,
  TYPIST_DELAY,
  avatarPopAt,
  badgeAt,
  typingSchedule,
  typingState,
  typistOffset,
  watcherAt,
} from "./crowd-motion";
import { CrowdCursor } from "./CrowdCursor";
import type { CursorCrowdOptionSpecs } from "./options";
import { PALETTES, inkOn, type PaletteId } from "./palettes";
import { parseNames, parseSpot } from "./parse-crowd";

const EXIT_S = 0.25;

/**
 * Named cursors fly in from the edges one after another and drift around a
 * card like people in a shared doc. The last one types a line onto the card,
 * then the rest gather round to look at it.
 */
export function CursorCrowd({
  options,
  content,
}: StyleProps<CursorCrowdOptionSpecs, CursorCrowdContentSpecs>) {
  const { time, durationS } = useStyleClock();
  const names = useMemo(() => parseNames(content.names), [content.names]);
  const spot = useMemo(() => parseSpot(content.spot), [content.spot]);
  const schedule = useMemo(
    () => typingSchedule(content.cameo),
    [content.cameo],
  );

  const fade = Math.min(1, Math.max(0, (durationS - time) / EXIT_S));
  if (fade <= 0) return null;

  const f = time * FPS;
  const colors =
    PALETTES[(options.palette as PaletteId) ?? "bright"] ?? PALETTES.bright;
  const rect = cardRect(spot, options.heightBias);
  const places = watcherPlaces(rect);
  const watchers = names.slice(0, -1);
  const typistName = names[names.length - 1];
  const typistColor = colors[4];
  const ink = inkOn(options.card);
  const typing = typingState(f, schedule);
  const offset = typistOffset(
    f,
    typistFrom(rect),
    titleAnchor(rect),
    typing.end,
  );

  const members = [
    ...watchers.map((name, i) => ({
      name,
      color: colors[i],
      pop: avatarPopAt(f, DELAYS[i]),
    })),
    { name: typistName, color: typistColor, pop: avatarPopAt(f, TYPIST_DELAY) },
  ];

  return (
    <DesignFrame style={{ opacity: fade }}>
      <CameoCard
        rect={rect}
        surface={options.card}
        ink={ink}
        header={
          <CardHeader
            members={members}
            typist={typistName}
            done={typing.done}
            ink={ink}
          />
        }
        text={content.cameo}
        typed={typing.typed}
        caretColor={typistColor}
        caretVisible={typing.caretVisible}
        enter={ramp(f, 0, 12)}
        typist={
          <CrowdCursor
            name={typistName}
            color={typistColor}
            badge={badgeAt(f, TYPIST_DELAY, 12)}
            style={{ left: offset[0], top: offset[1], zIndex: 5 }}
          />
        }
      />
      {watchers.map((name, i) => {
        const [x, y] = watcherAt(f, i, places[i]);
        return (
          <CrowdCursor
            key={i}
            name={name}
            color={colors[i]}
            badge={badgeAt(f, DELAYS[i])}
            style={{ left: x, top: y, zIndex: 10 }}
          />
        );
      })}
    </DesignFrame>
  );
}
