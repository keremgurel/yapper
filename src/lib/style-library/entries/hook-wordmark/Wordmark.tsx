"use client";

import { useMemo } from "react";
import type { StyleProps } from "../../format/style-definition";
import { DesignFrame } from "../../runtime/design-frame";
import { ramp } from "../../runtime/easing";
import { presence } from "../../runtime/presence";
import { useStyleClock } from "../../runtime/style-runtime";
import { rgba } from "../../shared/rgba";
import type { WordmarkContentSpecs } from "./content";
import { Lockup } from "./Lockup";
import { layoutMark } from "./mark-layout";
import { plateIn, tagIn } from "./mark-motion";
import { MarkScrim } from "./MarkScrim";
import type { WordmarkOptionSpecs } from "./options";
import { Plate } from "./Plate";
import { TAG_SIZE, Tagline } from "./Tagline";

const EXIT_S = 0.25;
/** Type on the plate: near black, not pure black, so it sits in the frosted white. */
const PLATE_INK = "#121317";
const TEXT_SHADOW = "0 2px 22px rgba(0,0,0,0.42), 0 1px 3px rgba(0,0,0,0.3)";

/**
 * A show or series name as a lockup: a heavy first word lands with a small
 * spring, the light second word types on in the accent colour, and a
 * tagline rises under it. Optionally on a frosted white plate.
 */
export function Wordmark({
  options,
  content,
}: StyleProps<WordmarkOptionSpecs, WordmarkContentSpecs>) {
  const { time, durationS } = useStyleClock();
  const layout = useMemo(
    () => layoutMark(content.first, content.second),
    [content.first, content.second],
  );
  const shown = presence(time, durationS, 0, EXIT_S);
  if (shown <= 0 || !layout) return null;

  const { plate } = options;
  const tagline = content.tagline.trim();
  const ink = plate ? PLATE_INK : options.textColor;
  const shadow = plate ? undefined : TEXT_SHADOW;
  const height = layout.size * 1.05 + (tagline ? TAG_SIZE * 1.7 : 0);

  return (
    <DesignFrame style={{ opacity: shown }}>
      {plate ? null : (
        <MarkScrim
          centerY={options.centerY}
          height={height}
          strength={ramp(time, 0, 0.5)}
        />
      )}
      <div
        style={{
          position: "absolute",
          left: 0,
          width: 1080,
          top: options.centerY,
          display: "flex",
          justifyContent: "center",
          transform: "translateY(-50%)",
        }}
      >
        <Plate on={plate} progress={plateIn(time)}>
          <Lockup
            first={content.first.trim()}
            layout={layout}
            time={time}
            firstColor={ink}
            accent={options.accent}
            shadow={shadow}
          />
          {tagline ? (
            <Tagline
              text={tagline}
              progress={tagIn(time, layout.second.length)}
              color={rgba(ink, plate ? 0.62 : 0.78)}
              shadow={shadow}
            />
          ) : null}
        </Plate>
      </div>
    </DesignFrame>
  );
}
