import { clamp01 } from "../../runtime/easing";

/**
 * The one clock all three channels read: the column's step, the pill and
 * field colours, and the pill's squash. Frame numbers are the recipe's at 30 fps.
 */
export const FPS = 30;
/** The list sits still for a second first, so the first beat reads as a beat and not a glitch. */
export const FIRST_BEAT_S = 30 / FPS;
/** The jump takes the first 6 frames of a beat; the rest is still. */
export const JUMP_S = 6 / FPS;
/** After the last beat the final colour holds at least this long. */
export const HOLD_S = 38 / FPS;
/** Below 12 frames a beat shows only a colour flash. */
export const MIN_BEAT_S = 12 / FPS;

export interface BeatPlan {
  firstS: number;
  beatS: number;
  jumpS: number;
  /** Steps after the first word: one fewer than the words. */
  beats: number;
}

/** The beat as asked, shortened (never under 12 frames) when the clip has no room for every beat plus the hold. */
export function planBeats(
  wordCount: number,
  beatS: number,
  durationS: number,
): BeatPlan {
  const beats = Math.max(0, wordCount - 1);
  const room = durationS - FIRST_BEAT_S - HOLD_S;
  const fitted =
    beats > 0 ? Math.min(beatS, Math.max(MIN_BEAT_S, room / beats)) : beatS;
  return {
    firstS: FIRST_BEAT_S,
    beatS: fitted,
    jumpS: Math.min(JUMP_S, fitted / 2),
    beats,
  };
}

/** A steep ease-out, exponent 3.2: the jump lands hard and then nothing moves. */
export const snap = (x: number): number => 1 - (1 - clamp01(x)) ** 3.2;

export interface BeatState {
  /** Beats fired so far; also the index of the word in the pill. */
  beat: number;
  /** Progress of the current jump, 1 once it has landed. */
  t: number;
  /** Rows the column has moved, continuous. */
  step: number;
  /** Seconds since the current beat fired. */
  sinceS: number;
}

export function beatAt(time: number, plan: BeatPlan): BeatState {
  const raw = (time - plan.firstS) / plan.beatS;
  const beat = Math.min(plan.beats, Math.max(0, Math.floor(raw) + 1));
  if (beat === 0) return { beat: 0, t: 1, step: 0, sinceS: Infinity };
  const start = plan.firstS + (beat - 1) * plan.beatS;
  const t = snap((time - start) / plan.jumpS);
  return { beat, t, step: beat - 1 + t, sinceS: time - start };
}

/** Rows per frame the column is moving, for the motion blur. Zero while it rests. */
export const rowVelocity = (time: number, plan: BeatPlan): number =>
  beatAt(time + 0.5 / FPS, plan).step - beatAt(time - 0.5 / FPS, plan).step;

const through = (t: number, a: number, b: number, c: number): number =>
  t < 0.6 ? a + (b - a) * (t / 0.6) : b + (c - b) * ((t - 0.6) / 0.4);

/** The pill catches the word: taller and narrower at the hit, overshoots, settles in the jump. */
export function squash(state: BeatState): { sx: number; sy: number } {
  if (state.beat === 0) return { sx: 1, sy: 1 };
  const t = clamp01(state.t);
  return { sx: through(t, 0.97, 1.01, 1), sy: through(t, 1.14, 0.96, 1) };
}

/** The flare as the pill catches a word, gone in about three frames. */
export const hitGlow = (state: BeatState): number =>
  state.beat === 0 ? 0 : Math.exp(-(state.sinceS * FPS) / 3.2);

export interface RowLook {
  opacity: number;
  scale: number;
  blur: number;
}

/**
 * A waiting word `offset` rows from the pill (negative is above). Next to the
 * pill it is 42% bright, 15 points less per row further, smaller and softer.
 * The copy under the pill fades out, since the pill draws its own. With a
 * lead line above the pill, rows above it are gone by half a row up, so they never cross it.
 */
export function rowLook(offset: number, hasLead: boolean): RowLook {
  const d = Math.abs(offset);
  let opacity = Math.max(0, 0.42 - 0.15 * Math.max(0, d - 1));
  opacity *= clamp01(d * 2);
  if (hasLead && offset < 0) opacity *= clamp01(1 + 2 * offset);
  return {
    opacity,
    scale: 1 - Math.min(0.14, 0.05 * Math.max(0, d - 0.5)),
    blur: Math.max(0, d - 1.2) * 3.5,
  };
}
