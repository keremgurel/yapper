import { interStack } from "../../shared/ink";
import { rgba } from "../../shared/rgba";
import { rowLook } from "./beat-clock";
import type { BeatLayout } from "./layout";
import { PILL_X } from "./layout";
import { wordAt } from "./parse-words";

/**
 * The waiting words: one plain column that steps up a row per beat. The
 * list repeats above and below itself, so the last beat never shows an
 * empty row under the pill.
 */
export function WordColumn({
  words,
  step,
  layout,
  centerY,
  hasLead,
  arrive,
  color,
  filter,
}: {
  words: readonly string[];
  step: number;
  layout: BeatLayout;
  centerY: number;
  hasLead: boolean;
  /** 0 to 1 as the column rises out of soft focus at the start. */
  arrive: number;
  color: string;
  filter?: string;
}) {
  const first = Math.floor(step) - 6;
  const rows = Array.from({ length: 13 }, (_, k) => first + k);
  return (
    <div style={{ position: "absolute", inset: 0, filter }}>
      {rows.map((i) => {
        const offset = i - step;
        const look = rowLook(offset, hasLead);
        const opacity = look.opacity * arrive;
        if (opacity < 0.01) return null;
        const blur = look.blur + (1 - arrive) * 10;
        const y = centerY + offset * layout.rowH + (1 - arrive) * 40;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: PILL_X + layout.padL,
              top: y - layout.rowH / 2,
              height: layout.rowH,
              display: "flex",
              alignItems: "center",
              whiteSpace: "nowrap",
              fontFamily: interStack,
              fontWeight: 700,
              fontSize: layout.size,
              lineHeight: 1,
              letterSpacing: "-0.035em",
              color: rgba(color, opacity),
              transform: `scale(${look.scale.toFixed(4)})`,
              transformOrigin: "0% 50%",
              filter: blur > 0.3 ? `blur(${blur.toFixed(2)}px)` : undefined,
            }}
          >
            {wordAt(words, i)}
          </div>
        );
      })}
    </div>
  );
}
