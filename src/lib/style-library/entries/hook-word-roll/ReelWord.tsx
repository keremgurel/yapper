import { useId } from "react";
import { CARD_TYPE, mixHex, rowLook } from "./reel-motion";
import { rollType } from "./type";

interface Props {
  word: string;
  /** Rows away from the middle of the window. */
  d: number;
  motion: number;
  size: number;
  row: number;
  dim: string;
  accent: string;
}

/** One row of the reel: blurred up and down, faded, flattened and greyed by its distance from the middle. */
export function ReelWord({ word, d, motion, size, row, dim, accent }: Props) {
  const id = `wr-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const look = rowLook(d, motion);
  const blur = look.blur * (size / CARD_TYPE);
  return (
    <div style={{ position: "relative", height: row }}>
      <svg width={0} height={0} style={{ position: "absolute" }} aria-hidden>
        <filter
          id={id}
          x="-10%"
          y="-120%"
          width="120%"
          height="340%"
          colorInterpolationFilters="sRGB"
        >
          <feGaussianBlur stdDeviation={`0 ${blur.toFixed(2)}`} />
        </filter>
      </svg>
      <div
        style={{
          ...rollType(size),
          height: row,
          display: "flex",
          alignItems: "center",
          opacity: look.opacity,
          transform: `scaleY(${look.squash.toFixed(4)})`,
          filter: blur > 0.3 ? `url(#${id})` : undefined,
          color: mixHex(dim, accent, look.tint),
        }}
      >
        {word}
      </div>
    </div>
  );
}
