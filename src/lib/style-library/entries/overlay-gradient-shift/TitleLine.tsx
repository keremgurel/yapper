import { Fragment } from "react";
import { interStack } from "../../shared/ink";
import { rgba } from "../../shared/rgba";
import { lineScale, lineVisible, wordPose, type LinePlan } from "./line-motion";
import { mixHex } from "./mix-hex";

/** Type for the title: one size, so every line hits the same spot. */
export const TITLE_SIZE = 124;
/** Middle of the title block on the full frame, under the ring's centre. */
export const TITLE_Y = 1010;
const SIDE = 84;

/**
 * One title line, word by word. Lines share one spot and never overlap:
 * each one is gone before the next begins.
 */
export function TitleLine({
  text,
  plan,
  frame,
  color,
  glow,
  shade,
}: {
  text: string;
  plan: LinePlan;
  frame: number;
  color: string;
  glow: string;
  shade: string;
}) {
  if (!lineVisible(frame, plan)) return null;
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <div
      style={{
        position: "absolute",
        left: SIDE,
        right: SIDE,
        top: TITLE_Y,
        transform: `translateY(-50%) scale(${lineScale(frame, plan)})`,
        transformOrigin: "0 50%",
        fontFamily: interStack,
        fontWeight: 700,
        fontSize: TITLE_SIZE,
        lineHeight: 1.02,
        letterSpacing: "-0.04em",
        overflowWrap: "break-word",
      }}
    >
      {words.map((word, i) => {
        const pose = wordPose(frame, plan, i);
        const glowLeft = 1 - pose.settle;
        return (
          <Fragment key={i}>
            {i > 0 ? " " : null}
            <span
              style={{
                display: "inline-block",
                opacity: pose.opacity,
                filter:
                  pose.blurEm > 0.001
                    ? `blur(${(pose.blurEm * TITLE_SIZE).toFixed(2)}px)`
                    : undefined,
                transform: `translateY(${pose.shiftEm.toFixed(3)}em)`,
                color: mixHex(glow, color, pose.settle),
                textShadow:
                  `0 10px 50px ${rgba(shade, 0.4)}` +
                  (glowLeft > 0.01
                    ? `, 0 0 ${(0.38 * glowLeft).toFixed(3)}em ${rgba(glow, 0.45 * pose.opacity * glowLeft)}`
                    : ""),
              }}
            >
              {word}
            </span>
          </Fragment>
        );
      })}
    </div>
  );
}
