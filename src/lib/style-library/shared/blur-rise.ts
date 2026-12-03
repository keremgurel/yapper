import type { CSSProperties } from "react";

/**
 * The blur-slide entrance: rise, focus and fade on one shared progress `p`,
 * so a word comes out of soft focus instead of sliding in and fading on the
 * way. Splitting the three onto separate curves, even identical ones, leaves
 * a word in place but still soft.
 *
 * Ported from the blur-slide card of video-shotcraft (Apache-2.0).
 */
export const blurRise = (
  p: number,
  risePx: number,
  blurPx: number,
): CSSProperties => ({
  display: "inline-block",
  opacity: p,
  transform: `translateY(${((1 - p) * risePx).toFixed(2)}px)`,
  filter: p >= 0.999 ? undefined : `blur(${((1 - p) * blurPx).toFixed(2)}px)`,
});
