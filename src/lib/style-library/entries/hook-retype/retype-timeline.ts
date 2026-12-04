/**
 * The three acts of the error-retype typewriter, with no drawing in it.
 * Ported from the typewriter-moves card of video-shotcraft (Apache-2.0):
 * type the plain word at 2 frames a character, hesitate 16 frames with the
 * caret blinking twice, backspace at 1.5 frames a character, take a 3.5
 * frame breath, then type the real word at 1.5 frames a character. Counts
 * are frame stepped, never eased: eased typing reads as a loading bar.
 */

const FPS = 30;
const TYPE_START = 2;
const TYPE_STEP = 2;
const PAUSE = 16;
const DELETE_STEP = 1.5;
const BREATH = 3.5;
const RETYPE_STEP = 1.5;
/** Two blink cycles of 10 frames once the line is done, then the caret is gone. */
const DONE_BLINKS = 20;
/** Half a blink while hesitating, and once the line is done. */
const HESITATE_HALF = 4;
const DONE_HALF = 5;
/** The highlight sweeps under the real word in 14 frames, one frame after it is typed. */
const HIGHLIGHT_FRAMES = 14;
/** The card holds a true still for at least 50 frames at the end. */
const HOLD = 50;

export interface RetypeScript {
  /** The stem and the plain word, as first typed. */
  first: string;
  /** The stem and the real word, as finally read. */
  second: string;
  /** Characters both lines share: the stem and its space. */
  keep: number;
}

/** Joins the stem to each ending with one space, skipping empty parts. */
export function retypeScript(
  stem: string,
  wrong: string,
  right: string,
): RetypeScript {
  const s = stem.trim();
  const join = (end: string) => [s, end.trim()].filter(Boolean).join(" ");
  return {
    first: join(wrong),
    second: join(right),
    keep: s ? s.length + 1 : 0,
  };
}

/** Frame marks of the timeline for a script. */
export function retypeMarks(script: RetypeScript) {
  const deleteCount = Math.max(0, script.first.length - script.keep);
  const retypeCount = Math.max(0, script.second.length - script.keep);
  const pauseAt = TYPE_START + Math.max(0, script.first.length - 1) * TYPE_STEP;
  const deleteAt = pauseAt + PAUSE;
  const retypeAt = deleteAt + deleteCount * DELETE_STEP + BREATH;
  const typedAt = retypeAt + Math.max(0, retypeCount - 1) * RETYPE_STEP;
  const caretOffAt = typedAt + DONE_BLINKS;
  return {
    pauseAt,
    deleteAt,
    retypeAt,
    typedAt,
    caretOffAt,
    highlightAt: typedAt + 1,
    deleteCount,
    retypeCount,
  };
}

/**
 * Seconds the whole move needs, the closing still included. The caret's last
 * visible change is when it blinks off for the last time, half a blink before
 * it is removed, and the still is counted from there.
 */
export const retypeLengthS = (script: RetypeScript): number =>
  (retypeMarks(script).caretOffAt - DONE_HALF + HOLD) / FPS;

const steps = (f: number, start: number, step: number, max: number) =>
  f < start ? 0 : Math.min(max, Math.floor((f - start) / step) + 1);

export interface RetypeFrame {
  /** Which line is being laid out: the first take or the corrected one. */
  line: "first" | "second";
  /** How many of that line's characters are on screen. */
  shown: number;
  caret: boolean;
  /** 0..1 progress of the sweep under the real word, before easing. */
  highlight: number;
}

/** What is on screen at `time` seconds. */
export function retypeFrame(script: RetypeScript, time: number): RetypeFrame {
  const f = time * FPS;
  const m = retypeMarks(script);
  const typed = steps(f, TYPE_START, TYPE_STEP, script.first.length);
  const removed = steps(f, m.deleteAt, DELETE_STEP, m.deleteCount);
  const highlight = Math.min(
    1,
    Math.max(0, (f - m.highlightAt) / HIGHLIGHT_FRAMES),
  );
  const caret = caretOn(f, m);
  if (removed < m.deleteCount || (m.deleteCount === 0 && f < m.retypeAt)) {
    const shown = Math.max(Math.min(typed, script.keep), typed - removed);
    return { line: "first", shown, caret, highlight };
  }
  const added = steps(f, m.retypeAt, RETYPE_STEP, m.retypeCount);
  return { line: "second", shown: script.keep + added, caret, highlight };
}

/** Steady while typing and deleting, blinking while hesitating, two blinks when done, then gone. */
function caretOn(f: number, m: ReturnType<typeof retypeMarks>): boolean {
  if (f >= m.caretOffAt) return false;
  if (f >= m.typedAt) return Math.floor((f - m.typedAt) / DONE_HALF) % 2 === 0;
  if (f >= m.deleteAt) return true;
  if (f >= m.pauseAt)
    return Math.floor((f - m.pauseAt) / HESITATE_HALF) % 2 === 0;
  return true;
}
