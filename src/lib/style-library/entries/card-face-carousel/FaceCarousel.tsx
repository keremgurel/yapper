"use client";

import { useMemo } from "react";
import type { StyleProps } from "../../format/style-definition";
import { DesignFrame } from "../../runtime/design-frame";
import { presence } from "../../runtime/presence";
import { useStyleClock } from "../../runtime/style-runtime";
import { Avatar } from "./Avatar";
import { CarouselScrim } from "./CarouselScrim";
import type { FaceCarouselContentSpecs } from "./content";
import { FocusBracket } from "./FocusBracket";
import type { FaceCarouselOptionSpecs } from "./options";
import { parsePeople } from "./parse-people";
import {
  arrivals,
  blockShown,
  bracketOpen,
  facePose,
  queueAt,
  quoteShown,
} from "./queue-motion";
import { QuoteBlock } from "./QuoteBlock";

const EXIT_S = 0.3;
/** The bracket's middle, left of centre so the words have room beside it. */
const BRACKET_X = 232;
const QUOTE_X = 420;

/**
 * Testimonials as a queue of faces: a fixed focus bracket, round drawn
 * avatars springing up through it one at a time, each sharpening as it
 * lands while its quote and name rise in beside it.
 */
export function FaceCarousel({
  options,
  content,
}: StyleProps<FaceCarouselOptionSpecs, FaceCarouselContentSpecs>) {
  const { time, durationS } = useStyleClock();
  const people = useMemo(() => parsePeople(content.people), [content.people]);
  const at = useMemo(
    () => arrivals(people.length, durationS),
    [people.length, durationS],
  );
  const shown = presence(time, durationS, 0, EXIT_S);
  if (people.length === 0 || shown <= 0) return null;

  const q = queueAt(time, at);
  const enter = blockShown(time);
  const cy = options.centerY;
  const fade =
    "linear-gradient(180deg, transparent 0%, #000 26%, #000 74%, transparent 100%)";

  return (
    <DesignFrame style={{ opacity: shown }}>
      <CarouselScrim centerY={cy} strength={enter} />
      <div
        style={{
          position: "absolute",
          left: BRACKET_X - 160,
          width: 320,
          top: cy - 470,
          height: 940,
          WebkitMaskImage: fade,
          maskImage: fade,
          opacity: enter,
        }}
      >
        <div style={{ position: "absolute", left: 160, top: 470 }}>
          {people.map((person, i) => (
            <Avatar
              key={i}
              initials={person.initials}
              index={i}
              pose={facePose(i, q)}
            />
          ))}
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: BRACKET_X,
          top: cy,
          opacity: enter,
          transform: `scale(${(1.15 - 0.15 * enter).toFixed(4)})`,
        }}
      >
        <FocusBracket
          open={bracketOpen(time, at)}
          color={options.bracketColor}
        />
      </div>
      <div style={{ position: "absolute", left: QUOTE_X, top: cy }}>
        {people.map((person, i) => (
          <QuoteBlock
            key={i}
            quote={person.quote}
            name={person.name}
            shown={quoteShown(time, i, at)}
            color={options.textColor}
          />
        ))}
      </div>
    </DesignFrame>
  );
}
