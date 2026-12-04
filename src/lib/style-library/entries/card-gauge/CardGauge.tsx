"use client";

import type { StyleProps } from "../../format/style-definition";
import { DesignFrame } from "../../runtime/design-frame";
import { useStyleClock } from "../../runtime/style-runtime";
import type { GaugeContentSpecs } from "./content";
import { GaugeCard } from "./GaugeCard";
import { CARD_H, CARD_W } from "./gauge-geometry";
import { gaugeState } from "./gauge-motion";
import type { GaugeOptionSpecs } from "./options";
import { parseReading } from "./reading";

const EXIT_S = 0.25;
/** Inside a split's open area the card is drawn smaller. */
const SLOT_STAGE = { width: CARD_W + 80, height: CARD_H + 80, scale: 0.8 };

/**
 * A dark glass gauge that self-tests: the needle swings the full arc, lights
 * every tick it passes, then falls back past the true value and settles on it
 * while the readout counts up. For one number said out loud, like a retention
 * rate or a score out of ten.
 */
export function CardGauge({
  options,
  content,
  placement,
}: StyleProps<GaugeOptionSpecs, GaugeContentSpecs>) {
  const { time, durationS } = useStyleClock();
  const reading = parseReading(content.value, content.max);
  const fade = Math.min(1, Math.max(0, (durationS - time) / EXIT_S));
  if (!reading || fade <= 0) return null;

  const state = gaugeState(time, reading.fraction);
  const card = (left: number, top: number) => (
    <GaugeCard
      state={state}
      reading={reading}
      suffix={content.suffix}
      label={content.label}
      dialColor={options.dialColor}
      needleColor={options.needleColor}
      zoneColor={options.zoneColor}
      left={left}
      top={top}
    />
  );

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
        {card(40, 40)}
      </div>
    );
  }
  return (
    <DesignFrame style={{ opacity: fade }}>
      {card((1080 - CARD_W) / 2, options.centerY - CARD_H / 2)}
    </DesignFrame>
  );
}
