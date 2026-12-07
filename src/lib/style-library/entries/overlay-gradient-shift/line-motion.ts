import { clamp01, ramp } from "../../runtime/easing";
import { exit, inQuad, outQuad, outQuint, snappy, swift } from "./curves";
import { AFTER_SLAM_GAP, SLAM_START } from "./slam-motion";

/** How a title line leaves: a quick whole-line blur, or melting word by word into the slam. */
export type LineExit =
  | { kind: "fade"; start: number }
  | { kind: "melt"; start: number }
  | { kind: "none" };

export interface LinePlan {
  /** `reveal` blurs up word by word with a gradient stage; `land` comes in after the slam. */
  entrance: "reveal" | "land";
  start: number;
  exit: LineExit;
}

/** Frames between words and per word, from the two cards. */
const REVEAL = { gap: 5, each: 20, fadeLength: 12 } as const;
const MELT = { gap: 0.04 * 156, each: 0.1 * 156 } as const;
const LAND = {
  gap: 0.05 * 156,
  each: 0.11 * 156,
  settleFrom: 0.06 * 156,
  settleLength: 0.09 * 156,
} as const;

/** The last line lands after the slam, about 0.6 s after the field goes dark. */
export const LAND_START = SLAM_START + AFTER_SLAM_GAP;

const wordCount = (line: string) => line.split(/\s+/).filter(Boolean).length;

/** When the frame by frame melt of a line starts so its last word is gone as the slam hits. */
export const meltStart = (words: number): number =>
  SLAM_START - MELT.each - MELT.gap * Math.max(0, words - 1);

/**
 * Which stage each line belongs to. The last line always lands after the
 * slam; the lines before it ride the linear and radial stages.
 */
export function planLines(lines: readonly string[]): LinePlan[] {
  const n = lines.length;
  return lines.map((line, i): LinePlan => {
    if (i === n - 1)
      return { entrance: "land", start: LAND_START, exit: { kind: "none" } };
    const beforeSlam = i === n - 2;
    const start = n === 3 && i === 1 ? 66 : 6;
    return {
      entrance: "reveal",
      start,
      exit: beforeSlam
        ? {
            kind: "melt",
            start: Math.max(start + 40, meltStart(wordCount(line))),
          }
        : { kind: "fade", start: 52 },
    };
  });
}

/** One word's look at a frame. Blur and shift are in em so they follow the type size. */
export interface WordPose {
  opacity: number;
  blurEm: number;
  /** Positive is down. */
  shiftEm: number;
  /** 0 shows the glow colour, 1 the settled title colour. */
  settle: number;
}

function revealPose(f: number, plan: LinePlan, i: number): WordPose {
  const p = snappy(clamp01((f - plan.start - i * REVEAL.gap) / REVEAL.each));
  let opacity = p;
  let blurEm = (1 - p) * 0.078;
  let shiftEm = (1 - p) * 0.25;
  if (plan.exit.kind === "fade") {
    const out = exit(clamp01((f - plan.exit.start) / REVEAL.fadeLength));
    opacity *= 1 - out;
    blurEm += out * 0.056;
    shiftEm -= out * 0.15;
  } else if (plan.exit.kind === "melt") {
    const out = inQuad(
      ramp(f, plan.exit.start + i * MELT.gap, MELT.each, clamp01),
    );
    opacity *= 1 - out;
    blurEm += out * 0.31;
    shiftEm -= out * 0.19;
  }
  return { opacity, blurEm, shiftEm, settle: 1 };
}

function landPose(f: number, plan: LinePlan, i: number): WordPose {
  const d0 = plan.start + i * LAND.gap;
  const a = outQuint(ramp(f, d0, LAND.each, clamp01));
  const settle = outQuad(
    ramp(f, d0 + LAND.settleFrom, LAND.settleLength, clamp01),
  );
  return {
    opacity: a,
    blurEm: (1 - a) * 0.31,
    shiftEm: (1 - a) * 0.23,
    settle,
  };
}

export const wordPose = (f: number, plan: LinePlan, i: number): WordPose =>
  plan.entrance === "land" ? landPose(f, plan, i) : revealPose(f, plan, i);

/** The line that melts into the slam pushes in 3.5% while it waits. */
export const lineScale = (f: number, plan: LinePlan): number =>
  plan.exit.kind === "melt"
    ? 1 +
      0.035 *
        swift(
          clamp01(
            (f - plan.start) / Math.max(1, plan.exit.start + 28 - plan.start),
          ),
        )
    : 1;

/** Whether any word of the line can be seen at this frame. */
export const lineVisible = (f: number, plan: LinePlan): boolean => {
  if (f < plan.start) return false;
  if (plan.exit.kind === "fade") return f < plan.exit.start + REVEAL.fadeLength;
  if (plan.exit.kind === "melt") return f < plan.exit.start + 80;
  return true;
};

/** The frame the last line's last word has settled, for the end of the sample. */
export const settledAt = (words: number): number =>
  LAND_START +
  LAND.gap * Math.max(0, words - 1) +
  LAND.settleFrom +
  LAND.settleLength;
