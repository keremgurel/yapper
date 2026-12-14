import { beatBeforePunchline } from "./entries/beat-before-punchline";
import { bestTake } from "./entries/best-take";
import { chapterBeats } from "./entries/chapter-beats";
import { cutFiller } from "./entries/cut-filler";
import { keyLineCaptions } from "./entries/key-line-captions";
import { lCut } from "./entries/l-cut";
import { loopEnding } from "./entries/loop-ending";
import { openOnPayoff } from "./entries/open-on-payoff";
import { patternInterrupt } from "./entries/pattern-interrupt";
import { punchIn } from "./entries/punch-in";
import { soundOnBeats } from "./entries/sound-on-beats";
import { speedSetup } from "./entries/speed-setup";
import { startMidThought } from "./entries/start-mid-thought";
import { textHook } from "./entries/text-hook";
import { tightenPauses } from "./entries/tighten-pauses";
import type { TechniqueDefinition } from "./format";

/**
 * Every editing technique, in gallery order: the clean-up a take needs
 * first, then the opening, then pacing and emphasis through the middle, then
 * the ending. Adding one is a file in entries/ and a line here.
 */
export const TECHNIQUES: readonly TechniqueDefinition[] = [
  cutFiller,
  bestTake,
  tightenPauses,
  startMidThought,
  textHook,
  openOnPayoff,
  punchIn,
  beatBeforePunchline,
  patternInterrupt,
  speedSetup,
  chapterBeats,
  lCut,
  soundOnBeats,
  keyLineCaptions,
  loopEnding,
];

export const techniqueByID = (id: string) =>
  TECHNIQUES.find(
    (technique) => technique.id === id || technique.id === `techniques.${id}`,
  );
