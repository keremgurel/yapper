import { interStack } from "../../shared/ink";
import { rgba } from "../../shared/rgba";
import type { Tick } from "./tape-scale";

export const BAR_W = 960;
export const BAR_H = 176;
const TICK_TOP = 22;
const TICK = {
  major: { h: 62, w: 5, alpha: 0.9 },
  half: { h: 44, w: 4, alpha: 0.55 },
  minor: { h: 30, w: 3, alpha: 0.38 },
} as const;

/**
 * The frosted bar with the ruler printed on it. Ticks hang from the top
 * edge, numbers sit under the major ones, and both fade out toward the ends
 * of the bar so the tape seems to run on past them.
 */
export function TapeBar({
  ticks,
  tapeColor,
  ink,
  blur,
}: {
  ticks: Tick[];
  tapeColor: string;
  ink: string;
  blur: number;
}) {
  const fade =
    "linear-gradient(90deg, transparent 0%, #000 22%, #000 78%, transparent 100%)";
  return (
    <div
      style={{
        position: "absolute",
        left: -BAR_W / 2,
        top: -BAR_H / 2,
        width: BAR_W,
        height: BAR_H,
        borderRadius: 40,
        overflow: "hidden",
        background: `linear-gradient(180deg, ${rgba(tapeColor, 0.97)} 0%, ${rgba(tapeColor, 0.9)} 100%)`,
        backdropFilter: "blur(24px) saturate(1.2)",
        WebkitBackdropFilter: "blur(24px) saturate(1.2)",
        boxShadow: [
          `inset 0 2px 0 ${rgba("#FFFFFF", 0.9)}`,
          `inset 0 -14px 30px ${rgba(ink, 0.07)}`,
          `0 2px 6px ${rgba("#000000", 0.12)}`,
          `0 30px 60px -20px ${rgba("#000000", 0.45)}`,
        ].join(", "),
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          WebkitMaskImage: fade,
          maskImage: fade,
          filter: blur > 0.1 ? `blur(${blur.toFixed(2)}px)` : undefined,
        }}
      >
        {ticks.map((tick, i) => {
          const look = TICK[tick.kind];
          const x = BAR_W / 2 + tick.x;
          return (
            <div key={i}>
              <div
                style={{
                  position: "absolute",
                  left: x - look.w / 2,
                  top: TICK_TOP,
                  width: look.w,
                  height: look.h,
                  borderRadius: look.w,
                  background: rgba(ink, look.alpha),
                }}
              />
              {tick.label ? (
                <div
                  style={{
                    position: "absolute",
                    left: x - 120,
                    width: 240,
                    top: TICK_TOP + look.h + 14,
                    textAlign: "center",
                    fontFamily: interStack,
                    fontSize: 42,
                    fontWeight: 600,
                    letterSpacing: "-0.02em",
                    fontVariantNumeric: "tabular-nums",
                    lineHeight: 1,
                    color: rgba(ink, 0.72),
                  }}
                >
                  {tick.label}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}
