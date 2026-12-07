"use client";

import { useMemo, type ReactNode } from "react";
import type { StyleProps } from "../../format/style-definition";
import { DesignFrame } from "../../runtime/design-frame";
import { useStyleClock } from "../../runtime/style-runtime";
import { ClickRing } from "./ClickRing";
import type { ToggleHeroContentSpecs } from "./content";
import { cursorTip } from "./cursor-path";
import type { ToggleHeroOptionSpecs } from "./options";
import { PressCursor } from "./PressCursor";
import { CONTROL_H, clickPoint } from "./toggle-layout";
import { FPS, pressAmount, rippleAt } from "./toggle-motion";
import { parseSegments, planPresses } from "./toggle-plan";
import { ToggleControl } from "./ToggleControl";

const EXIT_S = 0.25;
/** Inside another block's area the control sits in the middle of a 1080 x 540 stage. */
const SLOT_STAGE = { width: 1080, height: 540, scale: 0.62 };

/**
 * An oversized two or three way switch: it floats up, a pointer slides in
 * and presses, the thumb slides to the next option and a tick pops up beside
 * the new word while the old one tucks away. For "before and now", "monthly
 * or yearly" and "off or on" moments.
 */
export function ToggleHero({
  options,
  content,
  placement,
}: StyleProps<ToggleHeroOptionSpecs, ToggleHeroContentSpecs>) {
  const { time, durationS } = useStyleClock();
  const labels = useMemo(
    () => parseSegments(content.segments),
    [content.segments],
  );
  const plan = useMemo(
    () => planPresses(labels.length, content.endsOn),
    [labels.length, content.endsOn],
  );
  if (labels.length < 2) return null;
  const fade = Math.min(1, Math.max(0, (durationS - time) / EXIT_S));
  if (fade <= 0) return null;
  const frame = time * FPS;

  const stage = (centerY: number): ReactNode => {
    const top = centerY - CONTROL_H / 2;
    const tip = cursorTip(frame, plan, top);
    const ring = rippleAt(frame, plan);
    const ringAt = ring
      ? clickPoint(plan.presses[ring.press].to, plan.count, top)
      : null;
    return (
      <>
        <ToggleControl
          frame={frame}
          plan={plan}
          labels={labels}
          top={top}
          options={options}
        />
        {ring && ringAt ? (
          <ClickRing
            x={ringAt.x}
            y={ringAt.y}
            t={ring.t}
            accent={options.accent}
          />
        ) : null}
        {tip ? (
          <PressCursor
            x={tip.x}
            y={tip.y}
            press={pressAmount(frame, plan)}
            opacity={tip.opacity}
          />
        ) : null}
      </>
    );
  };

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
        {stage(SLOT_STAGE.height / 2 - 40)}
      </div>
    );
  }
  return (
    <DesignFrame style={{ opacity: fade }}>
      {stage(options.centerY)}
    </DesignFrame>
  );
}
