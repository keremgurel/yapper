import { interStack } from "../../shared/ink";
import { Caret } from "./Caret";
import type { MarkLayout } from "./mark-layout";
import { GAP_EM } from "./mark-layout";
import {
  caretOpacity,
  firstLand,
  glide,
  letterIn,
  typedCount,
} from "./mark-motion";

/**
 * The name on one line: the heavy word lands, then the light word types on
 * after it. Untyped letters keep their space, so nothing reflows; the whole
 * line instead glides from the first word centred to the lockup centred.
 */
export function Lockup({
  first,
  layout,
  time,
  firstColor,
  accent,
  shadow,
}: {
  first: string;
  layout: MarkLayout;
  time: number;
  firstColor: string;
  accent: string;
  shadow: string | undefined;
}) {
  const { size, second, startShift } = layout;
  const land = firstLand(time);
  const blur = land.blur / land.scale;
  const shown = typedCount(time, second.length);
  return (
    <div
      style={{
        whiteSpace: "pre",
        fontFamily: interStack,
        fontSize: size,
        lineHeight: 1.05,
        transform: `translateX(${(startShift * glide(time, second.length)).toFixed(2)}px)`,
        textShadow: shadow,
      }}
    >
      <span
        style={{
          display: "inline-block",
          fontWeight: 800,
          letterSpacing: "-0.045em",
          color: firstColor,
          opacity: land.opacity,
          transform: `scale(${land.scale.toFixed(4)})`,
          transformOrigin: "50% 60%",
          filter: blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : undefined,
        }}
      >
        {first}
      </span>
      {second.length ? (
        <span
          style={{
            display: "inline-block",
            marginLeft: `${GAP_EM}em`,
            fontWeight: 300,
            letterSpacing: "-0.035em",
            color: accent,
          }}
        >
          {second.map((letter, i) => (
            <span key={i}>
              <span style={{ opacity: letterIn(time, i) }}>{letter}</span>
              {i === shown - 1 ? (
                <Caret
                  color={accent}
                  opacity={caretOpacity(time, second.length)}
                />
              ) : null}
            </span>
          ))}
          {shown === 0 ? (
            <span style={{ position: "absolute" }}>
              <Caret
                color={accent}
                opacity={caretOpacity(time, second.length)}
              />
            </span>
          ) : null}
        </span>
      ) : null}
    </div>
  );
}
