"use client";

import type { StyleProps } from "../../format/style-definition";
import { DesignFrame } from "../../runtime/design-frame";
import { useStyleClock } from "../../runtime/style-runtime";
import { CompareCard } from "./CompareCard";
import type { BeforeAfterContentSpecs } from "./content";
import type { BeforeAfterOptionSpecs } from "./options";
import { sliderPose } from "./slider-motion";

const EXIT_S = 0.25;
/** On the full frame the card sits near the top with even side margins. */
const CARD = { left: 70, right: 70, top: 110 };
/** Inside a split's open area the card keeps a small margin. */
const SLOT_INSET = 36;
/** The card rises this far as it comes in. */
const ENTER_RISE_PX = 24;

/**
 * Two versions of the same picture stacked in one framed card. The divider
 * is flung across, then scrubbed back slowly, revealing the after where it
 * passes. For a thumbnail, a room or an edit, before and after.
 */
export function BeforeAfter({
  options,
  content,
  placement,
}: StyleProps<BeforeAfterOptionSpecs, BeforeAfterContentSpecs>) {
  const { time, durationS } = useStyleClock();
  const after = content.after ?? content.before;
  if (!after) return null;
  const before = content.after ? content.before : null;

  const pose = sliderPose(time);
  const fade = Math.min(1, Math.max(0, (durationS - time) / EXIT_S));
  if (fade <= 0) return null;

  const card = (
    <CompareCard
      before={before}
      after={after}
      beforeLabel={content.beforeLabel}
      afterLabel={content.afterLabel}
      pose={pose}
      handleColor={options.handleColor}
      frameColor={options.frameColor}
    />
  );
  const motion = {
    opacity: fade * pose.enter,
    transform: `translateY(${((1 - pose.enter) * ENTER_RISE_PX).toFixed(2)}px)`,
  };

  if (placement === "slot") {
    return (
      <div style={{ position: "absolute", inset: SLOT_INSET, ...motion }}>
        {card}
      </div>
    );
  }
  return (
    <DesignFrame>
      <div
        style={{
          position: "absolute",
          ...CARD,
          height: options.height,
          ...motion,
        }}
      >
        {card}
      </div>
    </DesignFrame>
  );
}
