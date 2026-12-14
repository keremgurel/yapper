import type { TechniqueDemo } from "../../../src/lib/style-library/techniques/demo";
import type { Half, TimedWord } from "./timing";

/** How long a punch or a reframe takes to land, in seconds. */
const SNAP = 0.08;

/** The presenter's zoom at `t` in the after half: punches and reframes. */
export function zoomAt(half: Half, demo: TechniqueDemo, t: number): number {
  const steps: { at: number; scale: number }[] = [{ at: 0, scale: 1 }];
  if (demo.reframe) {
    let close = false;
    for (const word of half.words)
      if (word.opens && word.index > 0) {
        close = !close;
        steps.push({ at: word.start, scale: close ? 1.12 : 1 });
      }
  }
  half.words.forEach((word) => {
    if (!word.word.punch) return;
    steps.push({ at: word.start, scale: 1.15 });
    const next = nextSentence(half, word);
    if (next) steps.push({ at: next.start, scale: 1 });
  });
  steps.sort((a, b) => a.at - b.at);
  let from = 1;
  let to = 1;
  let since = 0;
  for (const step of steps) {
    if (step.at > t) break;
    from = to;
    to = step.scale;
    since = step.at;
  }
  const k = Math.min(1, (t - since) / SNAP);
  return from + (to - from) * k;
}

function nextSentence(half: Half, word: TimedWord): TimedWord | undefined {
  return half.words.find((w) => w.index > word.index && w.opens);
}

/** The stretch a cutaway covers in the after half, starting a beat early. */
export function cutawaySpan(half: Half): [number, number] | null {
  const words = half.words.filter((w) => w.word.cutaway);
  if (!words.length) return null;
  return [words[0].start - 0.2, words.at(-1)!.end + 0.3];
}
