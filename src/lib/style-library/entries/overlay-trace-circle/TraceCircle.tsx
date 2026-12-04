"use client";

import { useMemo } from "react";
import type { StyleProps } from "../../format/style-definition";
import { DesignFrame } from "../../runtime/design-frame";
import { presence } from "../../runtime/presence";
import { useStyleClock } from "../../runtime/style-runtime";
import type { TraceCircleContentSpecs } from "./content";
import { CropMarks } from "./CropMarks";
import { labelPlace } from "./label-place";
import type { TraceCircleOptionSpecs } from "./options";
import { TraceLabel } from "./TraceLabel";
import { TraceStroke } from "./TraceStroke";
import {
  closeFlash,
  holdPush,
  labelIn,
  penOpacity,
  traceProgress,
} from "./trace-motion";
import { runningLength, svgPath, traceLoop } from "./trace-path";

const EXIT_S = 0.2;

/**
 * "Circle this": crop marks mark the spot, then an ink line with a pen head
 * runs once around it, overshoots its start, flares at the close and stays.
 * A short label inks in beside it.
 */
export function TraceCircle({
  options,
  content,
}: StyleProps<TraceCircleOptionSpecs, TraceCircleContentSpecs>) {
  const { time, durationS } = useStyleClock();
  const box = useMemo(
    () => ({
      cx: options.centerX,
      cy: options.centerY,
      width: options.width,
      height: options.height,
    }),
    [options.centerX, options.centerY, options.width, options.height],
  );
  const loop = useMemo(() => {
    const points = traceLoop(box, options.shape);
    return { points, lengths: runningLength(points), path: svgPath(points) };
  }, [box, options.shape]);
  const label = content.label.trim();
  const place = useMemo(() => labelPlace(box, label), [box, label]);

  const shown = presence(time, durationS, 0, EXIT_S);
  if (shown <= 0) return null;
  const progress = traceProgress(time);

  return (
    <DesignFrame style={{ opacity: shown }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `scale(${holdPush(time).toFixed(5)})`,
          transformOrigin: `${box.cx}px ${box.cy}px`,
        }}
      >
        <svg
          width={1080}
          height={1920}
          viewBox="0 0 1080 1920"
          style={{
            position: "absolute",
            inset: 0,
            overflow: "visible",
            filter: "drop-shadow(0 2px 6px rgba(0,0,0,0.35))",
          }}
        >
          <CropMarks box={box} time={time} ink={options.ink} />
          <TraceStroke
            path={loop.path}
            points={loop.points}
            lengths={loop.lengths}
            progress={progress}
            flash={closeFlash(time)}
            penOpacity={penOpacity(progress)}
            ink={options.ink}
            weight={options.weight}
          />
        </svg>
        {label ? (
          <TraceLabel
            text={label}
            centerX={place.centerX}
            top={place.top}
            progress={labelIn(time)}
            ink={options.ink}
            color={options.labelColor}
          />
        ) : null}
      </div>
    </DesignFrame>
  );
}
