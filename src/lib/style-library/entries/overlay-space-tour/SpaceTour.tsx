"use client";

import { useMemo } from "react";
import type { StyleProps } from "../../format/style-definition";
import { DesignFrame } from "../../runtime/design-frame";
import { useStyleClock } from "../../runtime/style-runtime";
import { rgba } from "../../shared/rgba";
import { cardInk, luminance, moteColor } from "./card-colors";
import type { SpaceTourContentSpecs } from "./content";
import { easeOutSettle, ramp } from "../../runtime/easing";
import { ClosingLine } from "./ClosingLine";
import { blurSamples, SHUTTER_FRAMES } from "./motion-blur";
import type { SpaceTourOptionSpecs } from "./options";
import { parseCards } from "./parse-cards";
import { overviewBox, overviewPose, STATIONS } from "./poses";
import { PERSPECTIVE_PX } from "./space-math";
import { FPS, timelineFor } from "./timeline";
import { World, type TourScene } from "./World";

const EXIT_S = 0.25;

/**
 * A full-screen cutaway: three to five cards float in space at their own
 * angles, the camera flies to face each in turn by undoing its pose, then
 * pulls back until every card is in frame and lit. For the steps of a
 * process or the parts of a week.
 */
export function SpaceTour({
  options,
  content,
}: StyleProps<SpaceTourOptionSpecs, SpaceTourContentSpecs>) {
  const { time, durationS } = useStyleClock();
  const title = content.title.trim();
  const scene = useMemo<TourScene | null>(() => {
    const cards = parseCards(content.cards);
    if (cards.length === 0) return null;
    const poses = STATIONS.slice(0, cards.length);
    return {
      cards,
      stops: [...poses, overviewPose(poses, overviewBox(title.length > 0))],
      timeline: timelineFor(cards.length, durationS * FPS),
      skim: options.skim,
      look: {
        cardColor: options.cardColor,
        accent: options.accent,
        ink: cardInk(options.cardColor),
      },
      moteColor: moteColor(options.background),
      title,
      titleColor: luminance(options.background) > 0.4 ? "#12151C" : "#FFFFFF",
    };
  }, [
    content.cards,
    title,
    durationS,
    options.skim,
    options.cardColor,
    options.accent,
    options.background,
  ]);

  const fade = Math.min(1, Math.max(0, (durationS - time) / EXIT_S));
  if (!scene || fade <= 0) return null;

  const frame = time * FPS;
  const [lastStart, lastEnd] =
    scene.timeline.flights[scene.timeline.flights.length - 1];
  const samples = blurSamples(frame, scene.stops, scene.timeline, scene.skim);
  return (
    <DesignFrame
      style={{
        opacity: fade,
        background: `radial-gradient(ellipse 90% 45% at 50% -6%, ${rgba(options.accent, 0.16)} 0%, ${rgba(options.accent, 0)} 70%), radial-gradient(ellipse 80% 40% at 85% 105%, ${rgba(options.accent, 0.08)} 0%, ${rgba(options.accent, 0)} 70%), ${options.background}`,
      }}
    >
      {Array.from({ length: samples }, (_, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            inset: 0,
            perspective: `${PERSPECTIVE_PX}px`,
            opacity: 1 / (i + 1),
          }}
        >
          <World
            f={
              samples > 1 ? frame - (SHUTTER_FRAMES * i) / (samples - 1) : frame
            }
            frame={frame}
            scene={scene}
          />
        </div>
      ))}
      {scene.title ? (
        <ClosingLine
          text={scene.title}
          shown={ramp(frame, lastStart + 18, 16, easeOutSettle)}
          startS={(lastEnd - 6) / FPS}
          color={scene.titleColor}
        />
      ) : null}
    </DesignFrame>
  );
}
