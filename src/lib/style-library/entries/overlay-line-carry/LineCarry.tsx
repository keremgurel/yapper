"use client";

import type { CSSProperties } from "react";
import type { StyleProps } from "../../format/style-definition";
import { DesignFrame } from "../../runtime/design-frame";
import { presence } from "../../runtime/presence";
import { useOnPreviewStage, useStyleClock } from "../../runtime/style-runtime";
import { CarryLine } from "./CarryLine";
import {
  FPS,
  VIEW_W,
  cameraAt,
  cameraSpeed,
  drawnAt,
  penOpacity,
  percentAt,
} from "./carry-motion";
import type { LineCarryContentSpecs } from "./content";
import { FrameTitle } from "./FrameTitle";
import type { LineCarryOptionSpecs } from "./options";
import { ProgressCard } from "./ProgressCard";
import { ResultFrame } from "./ResultFrame";
import { SpeedBlur } from "./SpeedBlur";

const ENTER_S = 0.15;
const EXIT_S = 0.25;

/**
 * "Step done, here is the result" in one unbroken line. A progress bar
 * fills, the line runs on out of its card, the camera pans sideways following
 * it with the pen pinned on screen, the line turns corners into a frame and
 * the picture appears inside once the frame is closed.
 */
export function LineCarry({
  options,
  content,
}: StyleProps<LineCarryOptionSpecs, LineCarryContentSpecs>) {
  const { time, durationS } = useStyleClock();
  const onStage = useOnPreviewStage();
  const shown = presence(time, durationS, ENTER_S, EXIT_S);
  if (shown <= 0) return null;

  const f = time * FPS;
  const lineY = options.lineY;
  const drawn = drawnAt(f);
  const world: CSSProperties = {
    position: "absolute",
    left: 0,
    top: 0,
    width: VIEW_W * 2,
    height: 1920,
    transform: `translateX(${(-cameraAt(f)).toFixed(2)}px)`,
  };
  const media = content.media || null;

  return (
    <DesignFrame style={{ opacity: shown }}>
      {onStage ? null : (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `linear-gradient(180deg, rgba(0,0,0,0) ${lineY - 600}px, rgba(0,0,0,0.5) ${lineY - 420}px, rgba(0,0,0,0.3) ${lineY - 120}px, rgba(0,0,0,0) ${lineY + 110}px)`,
          }}
        />
      )}
      <SpeedBlur speed={cameraSpeed(f)}>
        <div style={world}>
          <ProgressCard
            frame={f}
            percent={percentAt(f)}
            lineY={lineY}
            label={content.label}
            media={media}
            cardColor={options.cardColor}
            penColor={options.penColor}
          />
          <FrameTitle frame={f} lineY={lineY} text={content.title} />
          <ResultFrame frame={f} lineY={lineY} media={media} />
        </div>
      </SpeedBlur>
      <div style={world}>
        <CarryLine
          drawn={drawn}
          lineY={lineY}
          lineColor={options.lineColor}
          penColor={options.penColor}
          penOpacity={penOpacity(f)}
        />
      </div>
    </DesignFrame>
  );
}
