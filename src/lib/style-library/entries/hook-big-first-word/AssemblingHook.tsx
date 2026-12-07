import { interStack } from "../../shared/ink";
import type { HookLayout } from "./hook-layout";
import { LINE_HEIGHT, MARGIN } from "./hook-layout";
import {
  leadOpacity,
  lineBlur,
  lineScale,
  slideLeft,
  wordPush,
} from "./lead-motion";

const CENTER_X = 540;

/**
 * The hook line, scaled and slid as one piece about the first word's centre
 * and baseline. Those two points never move, so the line only shrinks into
 * place with no drift. The other words are pushed into their slots.
 */
export function AssemblingHook({
  layout,
  time,
  top,
  textColor,
  accent,
}: {
  layout: HookLayout;
  time: number;
  top: number;
  textColor: string;
  accent: string;
}) {
  const { size, lines, leadCenterX, baseline, initialScale } = layout;
  const scale = lineScale(time, initialScale);
  const slide = slideLeft(time) * (CENTER_X - leadCenterX);
  const blur = lineBlur(time, initialScale);
  const firstIndex = lines.map((_, row) =>
    lines.slice(0, row).reduce((n, l) => n + l.length, 0),
  );

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top,
        width: 1080,
        height: layout.height,
        transformOrigin: `${leadCenterX}px ${baseline}px`,
        transform: `translateX(${slide.toFixed(2)}px) scale(${scale.toFixed(5)})`,
        filter: blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : undefined,
        fontFamily: interStack,
        fontWeight: 800,
        fontSize: size,
        lineHeight: LINE_HEIGHT,
        letterSpacing: "-0.03em",
        color: textColor,
        textShadow: "0 2px 22px rgba(0,0,0,0.45), 0 1px 3px rgba(0,0,0,0.3)",
      }}
    >
      {lines.map((words, row) => (
        <div
          key={row}
          style={{
            position: "absolute",
            left: MARGIN,
            top: row * size * LINE_HEIGHT,
            whiteSpace: "nowrap",
          }}
        >
          {words.map((word, i) => {
            const at = firstIndex[row] + i;
            const push = at === 0 ? null : wordPush(time, at);
            return (
              <span key={i}>
                <span
                  style={{
                    display: "inline-block",
                    color: at === 0 ? accent : undefined,
                    opacity: push ? push.opacity : leadOpacity(time),
                    transform: push
                      ? `translateX(${(push.offsetEm * size).toFixed(2)}px)`
                      : undefined,
                  }}
                >
                  {word}
                </span>
                {i < words.length - 1 ? " " : null}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
}
