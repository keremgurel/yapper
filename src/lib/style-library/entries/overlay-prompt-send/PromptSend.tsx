"use client";

import { useMemo } from "react";
import type { StyleProps } from "../../format/style-definition";
import { clamp01, ramp } from "../../runtime/easing";
import { DesignFrame } from "../../runtime/design-frame";
import { presence } from "../../runtime/presence";
import { useStyleClock } from "../../runtime/style-runtime";
import { Burst } from "./Burst";
import type { PromptSendContentSpecs } from "./content";
import { Cursor } from "./Cursor";
import { cursorPoint } from "./cursor-path";
import type { PromptSendOptionSpecs } from "./options";
import { PlusButton } from "./PlusButton";
import { PromptBox } from "./PromptBox";
import { boxLayout } from "./prompt-layout";
import {
  beats,
  boxPose,
  burstAt,
  cameraScale,
  caretOpacity,
  cursorPose,
  pressAt,
  sentAt,
  typedCount,
} from "./prompt-timeline";
import { PromptText } from "./PromptText";
import { SendButton } from "./SendButton";

const EXIT_S = 0.3;
const INK = "#14161B";
/** How close the camera gets to the send button. */
const PUSH_DEPTH = 1.5;

/**
 * A prompt typed into a frosted box and sent: the box lands, the prompt
 * types in, the camera pushes in on the send button, a cursor glides over
 * and clicks it with a small burst, and the camera pulls back to the box,
 * now sending.
 */
export function PromptSend({
  options,
  content,
}: StyleProps<PromptSendOptionSpecs, PromptSendContentSpecs>) {
  const { time, durationS } = useStyleClock();
  const prompt = content.prompt.trim();
  const layout = useMemo(
    () => boxLayout(prompt, options.centerY),
    [prompt, options.centerY],
  );
  const b = useMemo(() => beats(prompt.length), [prompt.length]);
  const shown = presence(time, durationS, 0, EXIT_S);
  if (!prompt || shown <= 0) return null;

  const typed = typedCount(time, prompt.length);
  const camera = cameraScale(time, b, options.push ? PUSH_DEPTH : 1);
  const cursor = cursorPose(time, b);
  const tip = cursorPoint(
    layout.sendX,
    layout.sendY,
    cursor.travel,
    cursor.away,
  );
  const sent = sentAt(time, b);
  const breathe = sent * (0.5 + 0.5 * Math.sin((time - b.clickAt) * 4));

  return (
    <DesignFrame style={{ opacity: shown }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `scale(${camera.toFixed(4)})`,
          transformOrigin: `${layout.sendX}px ${layout.sendY}px`,
        }}
      >
        <PromptBox
          top={layout.top}
          height={layout.height}
          pose={boxPose(time)}
          accent={options.accent}
          boxColor={options.boxColor}
          glow={breathe}
          text={
            <PromptText
              text={prompt}
              typed={typed}
              placeholder={content.placeholder.trim()}
              caret={caretOpacity(time, b)}
              ink={INK}
              accent={options.accent}
            />
          }
          toolbar={
            <>
              <PlusButton ink={INK} />
              <SendButton
                accent={options.accent}
                ready={clamp01(typed / 3)}
                press={pressAt(time, b)}
                sent={sent}
              />
            </>
          }
        />
        <Burst
          x={layout.sendX}
          y={layout.sendY}
          p={burstAt(time, b)}
          accent={options.accent}
        />
      </div>
      <Cursor
        x={tip.x}
        y={tip.y}
        press={cursor.press}
        opacity={cursor.opacity * ramp(time, 0, 0.1)}
      />
    </DesignFrame>
  );
}
