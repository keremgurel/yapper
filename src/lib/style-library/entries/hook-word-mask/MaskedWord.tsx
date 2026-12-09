import { rgba } from "../../shared/rgba";
import { interStack } from "../../shared/ink";
import {
  driftX,
  GRADIENT_DEG,
  GRADIENT_PERIOD_PX,
  repeatX,
  wordBlur,
  wordOpacity,
  wordScale,
} from "./mask-motion";

export const WORD_LINE_HEIGHT = 1.0;

/**
 * One repeat of the light: the two colours, with a pale band where they
 * meet, so a bright sheen travels through the letters as it drifts.
 */
function gradient(from: string, to: string): string {
  const p = GRADIENT_PERIOD_PX;
  const sheen = "#F5F2FF";
  return `repeating-linear-gradient(${GRADIENT_DEG}deg, ${from} 0px, ${to} ${p * 0.38}px, ${rgba(sheen, 1)} ${p * 0.5}px, ${to} ${p * 0.62}px, ${from} ${p}px)`;
}

/** The big word as a window onto a moving gradient. */
export function MaskedWord({
  word,
  size,
  time,
  top,
  from,
  to,
}: {
  word: string;
  size: number;
  time: number;
  top: number;
  from: string;
  to: string;
}) {
  const scale = wordScale(time);
  const blur = wordBlur(time) / scale;
  const shadow = "drop-shadow(0 4px 26px rgba(0,0,0,0.38))";
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top,
        width: 1080,
        display: "flex",
        justifyContent: "center",
        opacity: wordOpacity(time),
        transform: `scale(${scale.toFixed(4)})`,
        filter: blur > 0.05 ? `blur(${blur.toFixed(2)}px) ${shadow}` : shadow,
      }}
    >
      <span
        style={{
          display: "inline-block",
          whiteSpace: "nowrap",
          fontFamily: interStack,
          fontWeight: 900,
          fontSize: size,
          lineHeight: WORD_LINE_HEIGHT,
          letterSpacing: "-0.045em",
          // A little room each side so the last letter's edge is not clipped off the background.
          padding: "0 0.06em",
          color: "transparent",
          backgroundImage: gradient(from, to),
          backgroundSize: `calc(100% + ${repeatX().toFixed(1)}px) 100%`,
          backgroundRepeat: "no-repeat",
          backgroundPosition: `${(-driftX(time)).toFixed(2)}px 0`,
          WebkitBackgroundClip: "text",
          backgroundClip: "text",
        }}
      >
        {word}
      </span>
    </div>
  );
}
