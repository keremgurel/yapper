"use client";

import { useEffect, useMemo, useState } from "react";
import { measureText } from "./measure-text";
import { type LineWidths, UNIT } from "./pill-layout";

/** Letter spacing of the side words, in recipe units. */
export const SIDE_TRACKING = -0.5;

/**
 * The sentence's widths in recipe units, measured again once the web font
 * has loaded so a fallback font's widths never stick.
 */
export function useLineWidths(
  before: string,
  words: readonly string[],
  after: string,
): LineWidths {
  const [fontsReady, setFontsReady] = useState(0);
  useEffect(() => {
    if (typeof document === "undefined" || !document.fonts) return;
    let live = true;
    void document.fonts.ready.then(() => live && setFontsReady((n) => n + 1));
    return () => {
      live = false;
    };
  }, []);
  const key = words.join("\n");
  return useMemo(() => {
    void fontsReady;
    const side = (t: string) =>
      t ? measureText(t, 800, UNIT.sideSize, SIDE_TRACKING) : 0;
    return {
      before: side(before),
      after: side(after),
      words: key
        .split("\n")
        .filter(Boolean)
        .map((w) => measureText(w, 700, UNIT.pillSize)),
    };
  }, [before, after, key, fontsReady]);
}
