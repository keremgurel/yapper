"use client";

import { useMemo } from "react";
import type { StyleProps } from "../../format/style-definition";
import { DesignFrame } from "../../runtime/design-frame";
import { ramp } from "../../runtime/easing";
import { presence } from "../../runtime/presence";
import { useStyleClock } from "../../runtime/style-runtime";
import { interStack } from "../../shared/ink";
import type { WeightPumpContentSpecs } from "./content";
import type { WeightPumpOptionSpecs } from "./options";
import { PumpedWord } from "./PumpedWord";
import { PumpScrim } from "./PumpScrim";
import { GAP_EM, layoutPump, LINE_HEIGHT, PUMPED_EM } from "./pump-layout";
import { wordIn } from "./pump-motion";

const EXIT_S = 0.25;
const BASE_WEIGHT = 500;

/**
 * A hook line where one word is said with emphasis: its weight pumps from
 * thin to black on three beats and then holds heavy, while the other words
 * stay at a steady medium weight.
 */
export function WeightPump({
  options,
  content,
}: StyleProps<WeightPumpOptionSpecs, WeightPumpContentSpecs>) {
  const { time, durationS } = useStyleClock();
  const layout = useMemo(
    () => layoutPump(content.hook, content.word),
    [content.hook, content.word],
  );
  const shown = presence(time, durationS, 0, EXIT_S);
  if (shown <= 0 || !layout) return null;

  const { size, lines, height } = layout;
  let index = 0;

  return (
    <DesignFrame style={{ opacity: shown }}>
      <PumpScrim
        centerY={options.centerY}
        height={height}
        strength={ramp(time, 0, 0.5)}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          width: 1080,
          top: options.centerY - height / 2,
          fontFamily: interStack,
          fontWeight: BASE_WEIGHT,
          fontSize: size,
          lineHeight: LINE_HEIGHT,
          letterSpacing: "-0.03em",
          color: options.textColor,
          textShadow: "0 2px 22px rgba(0,0,0,0.42), 0 1px 3px rgba(0,0,0,0.3)",
        }}
      >
        {lines.map((tokens, row) => (
          <div
            key={row}
            style={{
              display: "flex",
              justifyContent: "center",
              alignItems: "baseline",
              gap: `${GAP_EM}em`,
              whiteSpace: "nowrap",
            }}
          >
            {tokens.map((token) => {
              const motion = wordIn(time, index++);
              return (
                <span
                  key={index}
                  style={{
                    display: "inline-block",
                    fontSize: token.pumped ? `${PUMPED_EM}em` : undefined,
                    opacity: motion.opacity,
                    transform: `translateY(${motion.rise.toFixed(2)}px)`,
                    filter:
                      motion.blur > 0.05
                        ? `blur(${motion.blur.toFixed(2)}px)`
                        : undefined,
                  }}
                >
                  {token.pumped ? (
                    <PumpedWord
                      text={token.text}
                      time={time}
                      color={options.accent}
                    />
                  ) : (
                    token.text
                  )}
                </span>
              );
            })}
          </div>
        ))}
      </div>
    </DesignFrame>
  );
}
