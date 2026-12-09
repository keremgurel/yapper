import type { CSSProperties } from "react";
import { blurRise } from "../../shared/blur-rise";
import { rgba } from "../../shared/rgba";
import { CHIP_SCALE, type ClaimToken } from "./layout";

const CHIP_INK = "#16110A";

/**
 * The claim's lines, each word risen out of soft focus by its own progress.
 * Drawn twice: once as the resting text, and once as `lit` text that only
 * shows where the light is. The lit copy keeps the chip's room but draws no
 * chip, so the words land on exactly the same pixels.
 */
export function ClaimLines({
  lines,
  size,
  progress,
  chip,
  color,
  accent,
  lit,
}: {
  lines: ClaimToken[][];
  size: number;
  /** Entrance progress per word, in reading order. */
  progress: number[];
  chip: { scale: number; opacity: number };
  color: string;
  accent: string;
  lit: boolean;
}) {
  let index = 0;
  return (
    <>
      {lines.map((tokens, l) => (
        <div key={l} style={{ whiteSpace: "nowrap" }}>
          {tokens.map((token, i) => {
            const p = progress[index++] ?? 1;
            const rise = blurRise(p, 0.32 * size, 0.1 * size);
            return (
              <span key={i}>
                {i > 0 ? " " : null}
                {token.chip ? (
                  <span
                    style={{
                      ...rise,
                      opacity: chip.opacity,
                      transform: `${rise.transform} scale(${chip.scale.toFixed(4)})`,
                    }}
                  >
                    <Chip text={token.text} accent={accent} lit={lit} />
                  </span>
                ) : (
                  <span style={{ ...rise, color }}>{token.text}</span>
                )}
              </span>
            );
          })}
        </div>
      ))}
    </>
  );
}

function Chip({
  text,
  accent,
  lit,
}: {
  text: string;
  accent: string;
  lit: boolean;
}) {
  const style: CSSProperties = {
    display: "inline-block",
    fontSize: `${CHIP_SCALE}em`,
    fontWeight: 800,
    lineHeight: 1,
    padding: "0.17em 0.36em 0.2em",
    borderRadius: 999,
    verticalAlign: "0.08em",
    letterSpacing: "-0.03em",
  };
  if (lit)
    return <span style={{ ...style, color: "transparent" }}>{text}</span>;
  return (
    <span
      style={{
        ...style,
        color: CHIP_INK,
        textShadow: "none",
        background: `linear-gradient(180deg, ${rgba("#FFFFFF", 0.38)} 0%, ${rgba("#FFFFFF", 0)} 55%), ${accent}`,
        boxShadow: `inset 0 2px 0 ${rgba("#FFFFFF", 0.55)}, inset 0 -3px 8px ${rgba("#000000", 0.16)}, 0 8px 26px ${rgba(accent, 0.5)}`,
      }}
    >
      {text}
    </span>
  );
}
