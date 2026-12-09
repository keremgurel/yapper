"use client";

import { useMemo } from "react";
import type { StyleProps } from "../../format/style-definition";
import { lerp } from "../../runtime/easing";
import { DesignFrame } from "../../runtime/design-frame";
import { presence } from "../../runtime/presence";
import { useStyleClock } from "../../runtime/style-runtime";
import { interStack } from "../../shared/ink";
import type { TagPillContentSpecs } from "./content";
import { DealtChip } from "./DealtChip";
import { FormingChip } from "./FormingChip";
import type { TagPillOptionSpecs } from "./options";
import { FONT_SIZE, parseTags, restingSpots, typingSpot } from "./tag-layout";
import { caretOn, chipForm, dealPose, glide, typedCount } from "./tag-motion";

const EXIT_S = 0.3;

/**
 * The topics of the video as chips: the first tag types out as plain text
 * and turns into a solid accent chip with a bounce, then up to two more
 * chips deal in beside it.
 */
export function TagPill({
  options,
  content,
}: StyleProps<TagPillOptionSpecs, TagPillContentSpecs>) {
  const { time, durationS } = useStyleClock();
  const tags = useMemo(() => parseTags(content.tags), [content.tags]);
  const spots = useMemo(() => restingSpots(tags), [tags]);
  const shown = presence(time, durationS, 0, EXIT_S);
  if (shown <= 0 || tags.length === 0) return null;

  const first = tags[0];
  const n = first.length;
  const start = typingSpot(first);
  const end = spots[0];
  const g = tags.length > 1 ? glide(time, n) : 0;
  const cy = options.centerY;

  return (
    <DesignFrame style={{ opacity: shown }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          fontFamily: interStack,
          fontSize: FONT_SIZE,
          fontWeight: 700,
          lineHeight: 1.15,
          letterSpacing: "-0.02em",
        }}
      >
        {tags.slice(1).map((tag, i) => (
          <DealtChip
            key={i}
            text={tag}
            left={spots[i + 1].textLeft}
            top={cy + spots[i + 1].y}
            pose={dealPose(time, n, i + 1)}
            accent={options.accent}
          />
        ))}
        <FormingChip
          text={first}
          typed={typedCount(time, n)}
          caret={caretOn(time, n)}
          form={chipForm(time, n)}
          left={lerp(start.textLeft, end.textLeft, g)}
          top={cy + lerp(start.y, end.y, g)}
          accent={options.accent}
        />
      </div>
    </DesignFrame>
  );
}
