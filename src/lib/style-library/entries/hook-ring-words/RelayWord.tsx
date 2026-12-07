import { rgba } from "../../shared/rgba";
import { ChromeFill } from "./ChromeFill";
import {
  chromeStages,
  fillWipe,
  wordLook,
  type RelaySlot,
} from "./relay-motion";
import { overlayLayer, wordType } from "./word-type";

/** The recipe's word size, which its blur values are measured at. */
const RECIPE_SIZE = 230;

interface Props {
  f: number;
  slot: RelaySlot;
  word: string;
  size: number;
  last: boolean;
  cx: number;
  cy: number;
  color: string;
  sheenColor: string;
}

/**
 * One word of the relay in layers: the outline arrives first, then the fill
 * is revealed over it. The outline stays at a fifth as a faint double.
 */
export function RelayWord({
  f,
  slot,
  word,
  size,
  last,
  cx,
  cy,
  color,
  sheenColor,
}: Props) {
  const look = wordLook(f, slot);
  const fill = fillWipe(f, slot);
  const blur = (look.blur * size) / RECIPE_SIZE;
  const outlineOpacity = last
    ? 1 - chromeStages(f).chrome * 0.85
    : 1 - fill.progress * 0.8;
  return (
    <div
      style={{
        position: "absolute",
        left: cx,
        top: cy,
        transform: `translate(-50%, ${-0.6 * size}px) scale(${look.scale.toFixed(4)})`,
        transformOrigin: `50% ${0.6 * size}px`,
        opacity: look.opacity,
        filter: blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : undefined,
      }}
    >
      <div style={{ position: "relative" }}>
        <div
          style={{
            ...wordType(size),
            color: "transparent",
            WebkitTextStroke: `2px ${rgba(color, 0.6)}`,
            opacity: outlineOpacity,
          }}
        >
          {word}
        </div>
        {last ? (
          <ChromeFill
            f={f}
            word={word}
            size={size}
            color={color}
            sheenColor={sheenColor}
          />
        ) : fill.progress > 0 ? (
          <div
            style={{
              ...overlayLayer(size),
              color,
              WebkitMaskImage: fill.mask,
              maskImage: fill.mask,
              textShadow: "0 2px 24px rgba(0,0,0,0.35)",
            }}
          >
            {word}
          </div>
        ) : null}
      </div>
    </div>
  );
}
