"use client";

import { useMemo } from "react";
import type { StyleProps } from "../../format/style-definition";
import { DesignFrame } from "../../runtime/design-frame";
import { presence } from "../../runtime/presence";
import { useStyleClock } from "../../runtime/style-runtime";
import { interStack } from "../../shared/ink";
import { rgba } from "../../shared/rgba";
import { BackGlow } from "./BackGlow";
import { ClaimLines } from "./ClaimLines";
import type { SheenSweepContentSpecs } from "./content";
import { GlassPlate } from "./GlassPlate";
import { layoutClaim, PAD_X_EM, PAD_Y_EM, tokenize } from "./layout";
import { lightMask } from "./light-mask";
import type { SheenSweepOptionSpecs } from "./options";
import { SheenBand } from "./SheenBand";
import {
  chipPop,
  glowAt,
  platePose,
  push,
  sheenAt,
  sheenOnPlate,
  wordProgress,
} from "./sheen-motion";

const EXIT_S = 0.3;
const LINE_HEIGHT = 1.14;

/**
 * One claim on a smoked glass plate, with an optional word in an accent
 * chip. The plate lands out of soft focus, then a light crosses the glass
 * twice, lighting the words as it passes, while a glow breathes behind it.
 */
export function SheenSweep({
  options,
  content,
}: StyleProps<SheenSweepOptionSpecs, SheenSweepContentSpecs>) {
  const { time, durationS } = useStyleClock();
  const layout = useMemo(
    () => layoutClaim(tokenize(content.line, content.chip)),
    [content.line, content.chip],
  );
  const shown = presence(time, durationS, 0, EXIT_S);
  if (shown <= 0 || layout.lines.length === 0) return null;

  const { lines, size } = layout;
  const count = lines.reduce((n, l) => n + l.length, 0);
  const progress = Array.from({ length: count }, (_, i) =>
    wordProgress(time, i, count),
  );
  const pose = platePose(time);
  const chip = chipPop(time);
  const x = sheenAt(time);
  const lit = sheenOnPlate(x);
  const radius = lines.length === 1 ? 999 : 0.5 * size;
  const padding = `${PAD_Y_EM * size}px ${PAD_X_EM * size}px`;
  const text = {
    lines,
    size,
    progress,
    chip,
    accent: options.accent,
  };

  return (
    <DesignFrame style={{ opacity: shown }}>
      <BackGlow
        centerY={options.centerY}
        width={layout.width}
        height={layout.height}
        glow={glowAt(time)}
        accent={options.accent}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: options.centerY,
          display: "flex",
          justifyContent: "center",
          transform: `translateY(-50%) scale(${(pose.scale * push(time)).toFixed(4)})`,
          opacity: pose.opacity,
          filter:
            pose.blur > 0.3 ? `blur(${pose.blur.toFixed(2)}px)` : undefined,
          fontFamily: interStack,
          fontWeight: 700,
          fontSize: size,
          lineHeight: LINE_HEIGHT,
          letterSpacing: "-0.035em",
          textAlign: "center",
        }}
      >
        <GlassPlate radius={radius} padding={padding} accent={options.accent}>
          <ClaimLines
            {...text}
            color={rgba(options.textColor, 0.86)}
            lit={false}
          />
          {x !== null ? (
            <SheenBand
              x={x}
              strength={lit}
              width={layout.width}
              height={layout.height}
              radius={radius}
            />
          ) : null}
          {x !== null && lit > 0 ? (
            <div
              style={{
                position: "absolute",
                inset: 0,
                boxSizing: "border-box",
                padding,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                opacity: lit,
                textShadow: `0 0 ${(0.22 * size).toFixed(1)}px ${rgba("#FFFFFF", 0.75)}`,
                maskImage: lightMask(x, layout.width, layout.height, 0.24),
                WebkitMaskImage: lightMask(
                  x,
                  layout.width,
                  layout.height,
                  0.24,
                ),
              }}
            >
              <ClaimLines {...text} color={options.textColor} lit />
            </div>
          ) : null}
        </GlassPlate>
      </div>
    </DesignFrame>
  );
}
