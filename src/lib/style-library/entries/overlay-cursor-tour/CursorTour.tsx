"use client";

import { useMemo } from "react";
import type { StyleProps } from "../../format/style-definition";
import { DesignFrame } from "../../runtime/design-frame";
import { useStyleClock } from "../../runtime/style-runtime";
import { STAND_IN_APP_PAGE } from "../../samples/stand-in-app-page";
import type { CursorTourContentSpecs } from "./content";
import type { CursorTourOptionSpecs } from "./options";
import { SpeedBlur } from "./SpeedBlur";
import {
  PAGE,
  aimAt,
  cameraAt,
  cameraVelocity,
  introAt,
  toScreen,
} from "./tour-camera";
import { clickAt, pointerAt, stopResponse } from "./tour-pointer";
import { parseStops } from "./tour-stops";
import { FPS, tourTimeline } from "./tour-timeline";
import { TourCallout } from "./TourCallout";
import { TourPage } from "./TourPage";
import { TourPointer } from "./TourPointer";

/**
 * A full-screen walk through one page. The whole page first, then the
 * camera flies to each stop in turn while the pointer gets there just
 * ahead of it and clicks; the area lights up, a numbered pin lands and the
 * stop's label springs up. At the end the camera pulls back to the whole
 * page with every pin on it.
 */
export function CursorTour({
  options,
  content,
}: StyleProps<CursorTourOptionSpecs, CursorTourContentSpecs>) {
  const { time } = useStyleClock();
  const stops = useMemo(() => parseStops(content.callouts), [content.callouts]);
  const world = useMemo(
    () => stops.map((s) => ({ x: s.x * PAGE.width, y: s.y * PAGE.height })),
    [stops],
  );
  const aims = useMemo(() => stops.map(aimAt), [stops]);
  const timeline = useMemo(() => tourTimeline(stops.length), [stops.length]);

  const f = time * FPS;
  const cam = cameraAt(f, aims, timeline);
  const { vx, vy } = cameraVelocity(f, aims, timeline);
  const intro = introAt(f);
  const responses = stops.map((_, k) => stopResponse(f, k, timeline));
  const pointer = toScreen(pointerAt(f, world, timeline), cam);
  const tx = 540 - cam.x * cam.s;
  const ty = 960 - cam.y * cam.s;

  return (
    <DesignFrame
      style={{
        background: `radial-gradient(ellipse 90% 55% at 50% 0%, rgba(255,255,255,0.10), rgba(255,255,255,0) 70%), ${options.background}`,
      }}
    >
      <SpeedBlur vx={vx} vy={vy}>
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            transformOrigin: "0 0",
            transform: `translate(${tx.toFixed(2)}px, ${ty.toFixed(2)}px) scale(${cam.s.toFixed(5)})`,
            opacity: intro,
          }}
        >
          <TourPage
            src={content.page || STAND_IN_APP_PAGE}
            stops={world}
            responses={responses}
            accent={options.callout}
          />
        </div>
      </SpeedBlur>
      {stops.map((stop, k) => {
        const at = toScreen(world[k], cam);
        return (
          <TourCallout
            key={k}
            x={at.x}
            y={at.y}
            index={k}
            label={stop.label}
            response={responses[k]}
            accent={options.callout}
          />
        );
      })}
      <TourPointer
        x={pointer.x}
        y={pointer.y}
        click={clickAt(f, timeline)}
        color={options.pointer}
        accent={options.callout}
        opacity={intro}
      />
    </DesignFrame>
  );
}
