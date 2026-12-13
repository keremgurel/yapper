import {
  afterOrder,
  parseDemoScript,
  type DemoWord,
} from "../../../src/lib/style-library/techniques/demo";
import type { TechniqueDemo } from "../../../src/lib/style-library/techniques/demo";

/** One word on the loop's clock, in seconds from the start of its half. */
export interface TimedWord {
  word: DemoWord;
  index: number;
  start: number;
  end: number;
  /** First word of a sentence. */
  opens: boolean;
}

export interface Half {
  words: TimedWord[];
  duration: number;
}

export interface LoopTiming {
  before: Half;
  after: Half;
  /** Seconds the badge and strip take to change halves. */
  gap: number;
  duration: number;
}

const GAP = 0.4;
const TAIL = 0.5;

/** About as long as a word takes to say at a talking-head pace. */
const wordLength = (text: string) =>
  Math.min(0.46, 0.1 + 0.032 * text.replace(/[^\p{L}\p{N}]/gu, "").length);
const endsSentence = (text: string) => /[.!?]$/.test(text);

function lay(words: DemoWord[], after: boolean, rate: number): Half {
  const timed: TimedWord[] = [];
  let t = 0.25;
  words.forEach((word, index) => {
    const speed = after && word.fast ? rate : 1;
    const length = wordLength(word.text) / speed;
    const opens = index === 0 || endsSentence(words[index - 1].text);
    timed.push({ word, index, start: t, end: t + length, opens });
    t += length + 0.03 / speed;
    if (endsSentence(word.text)) t += 0.18 / speed;
    if (word.pause) t += after ? word.pause[1] : word.pause[0];
  });
  return { words: timed, duration: t + TAIL };
}

/** Both halves of a technique's demo, laid on one clock. */
export function loopTiming(demo: TechniqueDemo): LoopTiming {
  const words = parseDemoScript(demo.script);
  const rate = demo.rate ?? 1.25;
  const before = lay(words, false, rate);
  const afterWords = afterOrder(words);
  if (demo.loopInto) {
    const first = demo.loopInto.split(/\s+/).length;
    afterWords.push(...words.filter((w) => !w.cut && !w.moved).slice(0, first));
  }
  const after = lay(afterWords, true, rate);
  return {
    before,
    after,
    gap: GAP,
    duration: before.duration + GAP + after.duration + GAP,
  };
}

/** The word being said at `t`, or the last one said. */
export function wordAt(half: Half, t: number): TimedWord | undefined {
  let current: TimedWord | undefined;
  for (const word of half.words) if (word.start <= t) current = word;
  return current;
}
