"use client";

import { useMemo } from "react";
import type { StyleProps } from "../../format/style-definition";
import { DesignFrame } from "../../runtime/design-frame";
import { useStyleClock } from "../../runtime/style-runtime";
import type { ListRevealContentSpecs } from "./content";
import { FPS, listDrift, listLayout, rowPose } from "./list-motion";
import type { ListRevealOptionSpecs } from "./options";
import { parseItems } from "./parse-items";
import { RevealRow } from "./RevealRow";
import { rowColors } from "./surface";

const EXIT_S = 0.25;
const ROW_W = 920;
const LEFT = (1080 - ROW_W) / 2;
/** Inside a split's open area the list is drawn smaller around its middle. */
const SLOT_STAGE = { width: 1080, height: 1080, scale: 0.62 };

/**
 * A vertical list whose rows find their place one by one while the whole list
 * drifts slowly up, with one row highlighted by a sweep of light. For "here
 * are the five things" moments.
 */
export function ListReveal({
  options,
  content,
  placement,
}: StyleProps<ListRevealOptionSpecs, ListRevealContentSpecs>) {
  const { time, durationS } = useStyleClock();
  const items = useMemo(() => parseItems(content.items), [content.items]);
  if (items.length === 0) return null;

  const fade = Math.min(1, Math.max(0, (durationS - time) / EXIT_S));
  if (fade <= 0) return null;
  const frame = time * FPS;
  const drift = listDrift(frame, Math.round(durationS * FPS));
  const highlighted = Math.round(content.highlight) - 1;
  const plain = rowColors(options.rowColor, false);
  const lit = rowColors(options.highlightColor, true);

  const list = (centerY: number) => {
    const layout = listLayout(items.length, centerY);
    return (
      <div
        style={{
          position: "absolute",
          left: LEFT,
          top: layout.top,
          width: ROW_W,
          transform: `translateY(${drift.toFixed(3)}px)`,
        }}
      >
        {items.map((item, i) => (
          <RevealRow
            key={i}
            item={item}
            index={i}
            pose={rowPose(frame, i)}
            colors={i === highlighted ? lit : plain}
            highlighted={i === highlighted}
            top={i * (layout.rowH + layout.gap)}
            width={ROW_W}
            height={layout.rowH}
            labelPx={layout.labelPx}
          />
        ))}
      </div>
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
          opacity: fade,
        }}
      >
        {list(SLOT_STAGE.height / 2)}
      </div>
    );
  }
  return (
    <DesignFrame style={{ opacity: fade }}>{list(options.centerY)}</DesignFrame>
  );
}
