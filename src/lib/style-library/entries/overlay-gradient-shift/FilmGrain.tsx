import { useMemo } from "react";
import { svgDataUri } from "../../samples/svg-data-uri";

const TILE = 256;

const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/**
 * Film grain: a noise tile that changes every second frame and lands at a
 * new offset each time, so it crawls like film instead of sitting on the
 * picture. Also keeps big soft gradients from banding in a compressed video.
 */
export function FilmGrain({
  frame,
  opacity,
}: {
  frame: number;
  opacity: number;
}) {
  const step = Math.floor(frame / 2);
  const seed = step % 6;
  const tile = useMemo(
    () =>
      svgDataUri(
        `<svg xmlns="http://www.w3.org/2000/svg" width="${TILE}" height="${TILE}"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="${seed}" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter><rect width="100%" height="100%" filter="url(#n)"/></svg>`,
      ),
    [seed],
  );
  if (opacity <= 0) return null;
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        opacity,
        mixBlendMode: "soft-light",
        backgroundImage: `url("${tile}")`,
        backgroundSize: `${TILE}px ${TILE}px`,
        backgroundPosition: `${Math.floor(hash(step * 3 + 1) * TILE)}px ${Math.floor(hash(step * 7 + 2) * TILE)}px`,
      }}
    />
  );
}
