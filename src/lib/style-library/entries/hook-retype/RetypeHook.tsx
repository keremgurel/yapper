"use client";

import { useMemo } from "react";
import type { StyleProps } from "../../format/style-definition";
import { cubicBezier, ramp } from "../../runtime/easing";
import { DesignFrame } from "../../runtime/design-frame";
import { presence } from "../../runtime/presence";
import { useStyleClock } from "../../runtime/style-runtime";
import { faintTextShadow, interStack } from "../../shared/ink";
import type { RetypeContentSpecs } from "./content";
import { HookScrim } from "./HookScrim";
import type { RetypeOptionSpecs } from "./options";
import {
  blockHeight,
  fitSize,
  LINE_HEIGHT,
  LINE_LEFT,
  LINE_WIDTH,
} from "./retype-layout";
import { retypeFrame, retypeScript } from "./retype-timeline";
import { TypedLine } from "./TypedLine";

const EXIT_S = 0.2;
/** The scrim comes up over the recipe's 10 frame opening fade. */
const SCRIM_S = 10 / 30;
/** The recipe's snappy curve, for the highlight sweep. */
const snappy = cubicBezier(0.16, 1, 0.3, 1);

/**
 * A hook that corrects itself: the stem and a plain word type out, the caret
 * hesitates, the plain word is backspaced and the real one types in faster,
 * then a highlight sweeps under it and everything holds still.
 */
export function RetypeHook({
  options,
  content,
}: StyleProps<RetypeOptionSpecs, RetypeContentSpecs>) {
  const { time, durationS } = useStyleClock();
  const { script, size, height } = useMemo(() => {
    const s = retypeScript(content.stem, content.wrong, content.right);
    const takes = [s.first, s.second];
    const fitted = fitSize(takes);
    return { script: s, size: fitted, height: blockHeight(takes, fitted) };
  }, [content.stem, content.wrong, content.right]);
  const shown = presence(time, durationS, 0, EXIT_S);
  if (shown <= 0 || !script.second) return null;
  const frame = retypeFrame(script, time);
  const corrected = frame.line === "second";

  return (
    <DesignFrame style={{ opacity: shown }}>
      <HookScrim
        centerY={options.centerY}
        height={height}
        strength={ramp(time, 0, SCRIM_S)}
      />
      <div
        style={{
          position: "absolute",
          left: LINE_LEFT,
          width: LINE_WIDTH,
          top: options.centerY - height / 2,
          fontFamily: interStack,
          fontWeight: 700,
          fontSize: size,
          lineHeight: LINE_HEIGHT,
          letterSpacing: "-0.02em",
          color: options.textColor,
          textShadow: `0 2px 24px rgba(0,0,0,0.45), ${faintTextShadow}`,
          textAlign: "left",
        }}
      >
        <TypedLine
          text={corrected ? script.second : script.first}
          shown={frame.shown}
          keep={script.keep}
          caret={frame.caret}
          corrected={corrected}
          highlight={snappy(frame.highlight)}
          accent={options.accent}
        />
      </div>
    </DesignFrame>
  );
}
