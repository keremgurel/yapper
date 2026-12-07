"use client";

import { lerp } from "../../runtime/easing";
import { rgba } from "../../shared/rgba";
import { SegmentLabel } from "./SegmentLabel";
import { CONTROL_H, CONTROL_W, CONTROL_X, labelSize } from "./toggle-layout";
import {
  floatIn,
  iconScale,
  labelActive,
  thumbEdges,
  thumbVelocity,
} from "./toggle-motion";
import type { ToggleHeroOptionSpecs } from "./options";
import type { OptionValues } from "../../format/option-spec";
import { brightness, mixColor, restingText } from "./toggle-paint";
import type { TogglePlan } from "./toggle-plan";
import { ToggleThumb } from "./ToggleThumb";

/**
 * The oversized pill: a recessed track that floats up on a spring, its shadow
 * tightening as it lands, the thumb and the words on top.
 */
export function ToggleControl({
  frame,
  plan,
  labels,
  top,
  options,
}: {
  frame: number;
  plan: TogglePlan;
  labels: string[];
  top: number;
  options: OptionValues<ToggleHeroOptionSpecs>;
}) {
  const rise = floatIn(frame);
  const edges = thumbEdges(frame, plan);
  const size = labelSize(labels);
  const resting = restingText(options.controlColor);
  const tickColor = brightness(options.accent) > 0.6 ? "#0E1116" : "#FFFFFF";
  const light = brightness(options.controlColor) >= 0.5;
  return (
    <div
      style={{
        position: "absolute",
        left: CONTROL_X,
        top,
        width: CONTROL_W,
        height: CONTROL_H,
        borderRadius: CONTROL_H / 2,
        background: options.controlColor,
        border: `1px solid ${light ? rgba("#14161C", 0.09) : rgba("#FFFFFF", 0.08)}`,
        boxSizing: "border-box",
        boxShadow: [
          `inset 0 2px 5px ${rgba("#000000", light ? 0.08 : 0.35)}`,
          `inset 0 -1px 0 ${rgba("#FFFFFF", light ? 0.7 : 0.06)}`,
          `0 ${lerp(30, 14, rise).toFixed(1)}px ${lerp(80, 44, rise).toFixed(1)}px -18px ${rgba("#08090C", lerp(0.55, 0.4, rise))}`,
        ].join(", "),
        transform: `translateY(${(200 * (1 - rise)).toFixed(2)}px)`,
        opacity: Math.min(1, Math.max(0, rise * 1.5)),
      }}
    >
      <ToggleThumb
        edges={edges}
        count={labels.length}
        velocity={thumbVelocity(frame, plan)}
        color={options.thumbColor}
      />
      {labels.map((label, i) => (
        <SegmentLabel
          key={i}
          label={label}
          index={i}
          count={labels.length}
          size={size}
          color={mixColor(
            resting,
            options.textColor,
            labelActive(edges.center, i),
          )}
          tickScale={iconScale(frame, plan, i)}
          accent={options.accent}
          tickColor={tickColor}
        />
      ))}
    </div>
  );
}
