"use client";

import { useMemo } from "react";
import type { StyleProps } from "../../format/style-definition";
import { DesignFrame } from "../../runtime/design-frame";
import { cubicBezier, easeOutSettle, ramp } from "../../runtime/easing";
import { presence } from "../../runtime/presence";
import { useStyleClock } from "../../runtime/style-runtime";
import type { DialCountdownContentSpecs } from "./content";
import { DialDigit } from "./DialDigit";
import { DialRim, DialTicks } from "./DialFace";
import { FPS, RADIUS, digitPose, digitVelocity } from "./dial-motion";
import { dialNumbers } from "./dial-numbers";
import { dialGeometry, titleTopFor } from "./layout";
import { LandingLine } from "./LandingLine";
import { LowerScrim } from "./LowerScrim";
import type { DialCountdownOptionSpecs } from "./options";

const EXIT_S = 0.25;
const SMOOTH = cubicBezier(0.65, 0, 0.35, 1);

/**
 * Numbers on a big dial sweep past and brake on the creator's number, which
 * then travels into the first place of their line while the others go out
 * of focus where they stand. The words follow one by one, the last in the
 * accent colour.
 */
export function DialCountdown({
  options,
  content,
}: StyleProps<DialCountdownOptionSpecs, DialCountdownContentSpecs>) {
  const { time, durationS } = useStyleClock();
  const number = content.number.trim();
  const dial = useMemo(() => dialNumbers(number), [number]);
  const shown = presence(time, durationS, 0, EXIT_S);
  if (shown <= 0 || !number) return null;

  const frame = time * FPS;
  const arcTop = options.height;
  const cy = arcTop + RADIUS;
  const geometry = dialGeometry(
    arcTop,
    dial.labels,
    `${number} ${content.line}`,
  );
  const push = 1 + 0.006 * ramp(frame, 0, 100, SMOOTH);
  const rimIn = ramp(frame, 0, 14, easeOutSettle);
  const { digitColor, accentColor, dialColor } = options;

  return (
    <DesignFrame style={{ opacity: shown }}>
      <LowerScrim top={arcTop - 260} />
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `scale(${push.toFixed(5)})`,
          transformOrigin: `540px ${arcTop + 200}px`,
        }}
      >
        <DialTicks
          frame={frame}
          cy={cy}
          dialColor={dialColor}
          accentColor={accentColor}
        />
        <DialRim
          frame={frame}
          cy={cy}
          shown={rimIn}
          dialColor={dialColor}
          accentColor={accentColor}
        />
        <LandingLine
          frame={frame}
          top={titleTopFor(arcTop)}
          size={geometry.titleSize}
          number={number}
          text={content.line}
          color={digitColor}
          accent={accentColor}
        />
        {dial.labels.map((label, i) => {
          const pose = digitPose(frame, i, dial.heroIndex, geometry);
          if (!label || pose.opacity <= 0.002) return null;
          return (
            <DialDigit
              key={i}
              label={label}
              pose={pose}
              velocity={digitVelocity(frame, i, dial.heroIndex, geometry)}
              color={digitColor}
            />
          );
        })}
      </div>
    </DesignFrame>
  );
}
