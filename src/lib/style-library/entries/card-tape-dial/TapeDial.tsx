"use client";

import { useMemo } from "react";
import type { StyleProps } from "../../format/style-definition";
import { DesignFrame } from "../../runtime/design-frame";
import { presence } from "../../runtime/presence";
import { useStyleClock } from "../../runtime/style-runtime";
import type { TapeDialContentSpecs } from "./content";
import { inkFor } from "./ink-for";
import type { TapeDialOptionSpecs } from "./options";
import { Pointer } from "./Pointer";
import { Readout } from "./Readout";
import { BAR_H, BAR_W, TapeBar } from "./TapeBar";
import { TapeLabel } from "./TapeLabel";
import {
  labelShown,
  readoutShown,
  remaining,
  remainingSpeed,
  SETTLED_S,
  tapeShown,
  TRAVEL_MAJORS,
} from "./tape-motion";
import { MAJOR_PX, tapeScale, ticksAt } from "./tape-scale";
import { TapeScrim } from "./TapeScrim";
import { ramp } from "../../runtime/easing";

const EXIT_S = 0.3;

/**
 * A ruler tape flicked past a fixed pointer: it flies in fast, brakes with a
 * small overshoot and settles on the value, which then lands big above the
 * pointer with its unit, and a label rises under the tape.
 */
export function TapeDial({
  options,
  content,
}: StyleProps<TapeDialOptionSpecs, TapeDialContentSpecs>) {
  const { time, durationS } = useStyleClock();
  const valueText = content.value.trim();
  const value = Number(valueText.replace(/,/g, ""));
  const scale = useMemo(() => tapeScale(value), [value]);
  const shown = presence(time, durationS, 0, EXIT_S);
  if (!valueText || !Number.isFinite(value) || shown <= 0) return null;

  const distance = TRAVEL_MAJORS * scale.major;
  const reading = value - distance * remaining(time);
  const speedPx = Math.abs(remainingSpeed(time) * TRAVEL_MAJORS * MAJOR_PX);
  const tape = tapeShown(time);
  const ink = inkFor(options.tapeColor);
  const landed = ramp(time, SETTLED_S - 0.2, 0.5);

  return (
    <DesignFrame style={{ opacity: shown }}>
      <TapeScrim centerY={options.centerY} strength={Math.min(1, time / 0.4)} />
      <div style={{ position: "absolute", left: 540, top: options.centerY }}>
        <div
          style={{
            position: "absolute",
            opacity: tape.opacity,
            transform: `translateY(${tape.rise.toFixed(2)}px)`,
            filter:
              tape.blur > 0.05 ? `blur(${tape.blur.toFixed(2)}px)` : undefined,
          }}
        >
          <TapeBar
            ticks={ticksAt(reading, scale, BAR_W / 2 + 60)}
            tapeColor={options.tapeColor}
            ink={ink}
            blur={Math.min(5, speedPx / 900)}
          />
          <Pointer accent={options.accent} glow={landed} />
        </div>
        <Readout
          value={valueText}
          unit={content.unit.trim()}
          shown={readoutShown(time)}
          color={options.textColor}
          bottom={BAR_H / 2 + 76}
        />
        {content.label.trim() ? (
          <TapeLabel
            text={content.label.trim()}
            shown={labelShown(time)}
            color={options.textColor}
            top={BAR_H / 2 + 48}
          />
        ) : null}
      </div>
    </DesignFrame>
  );
}
