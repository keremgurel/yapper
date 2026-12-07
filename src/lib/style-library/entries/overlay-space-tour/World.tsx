"use client";

import { ramp } from "../../runtime/easing";
import { cameraAt, EASE_SMOOTH, focusOf } from "./camera";
import { Motes } from "./Motes";
import type { TourCardText } from "./parse-cards";
import { cameraTransform, type Pose } from "./space-math";
import type { TourTimeline } from "./timeline";
import { TourCard, type TourCardLook } from "./TourCard";

export interface TourScene {
  cards: TourCardText[];
  /** Each card's pose, then the overview. */
  stops: Pose[];
  timeline: TourTimeline;
  skim: boolean;
  look: TourCardLook;
  moteColor: string;
  title: string;
  titleColor: string;
}

/**
 * The whole world seen by the camera at frame `f`. `f` may fall between
 * frames for motion blur; what the cards say follows the real `frame`.
 */
export function World({
  f,
  frame,
  scene,
}: {
  f: number;
  frame: number;
  scene: TourScene;
}) {
  const { cards, stops, timeline, skim, look } = scene;
  const { cam, flown, tiltDeg } = cameraAt(f, stops, timeline, skim);
  const [lastStart, lastEnd] = timeline.flights[timeline.flights.length - 1];
  const over = ramp(f, lastStart, lastEnd - lastStart, EASE_SMOOTH);
  return (
    <div
      style={{
        position: "absolute",
        left: "50%",
        top: "50%",
        width: 0,
        height: 0,
        transformStyle: "preserve-3d",
        transform: cameraTransform(cam, tiltDeg),
      }}
    >
      <Motes color={scene.moteColor} />
      {cards.map((card, i) => (
        <TourCard
          key={i}
          card={card}
          index={i}
          count={cards.length}
          pose={stops[i]}
          focus={Math.max(focusOf(flown, i), over)}
          frame={frame}
          timeline={timeline}
          skim={skim}
          look={look}
        />
      ))}
    </div>
  );
}
