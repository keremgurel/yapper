/**
 * Turns the creator's start and end values into a readout: the step the
 * number ticks by, the ruler's tick spacing and how far the ruler scrolls.
 */
export interface DialScale {
  from: number;
  to: number;
  /** The readout moves in these clicks. */
  step: number;
  decimals: number;
  /** Labelled ruler ticks, five small ticks between each. */
  major: number;
  /** Ruler pixels per unit of value. */
  unitPx: number;
}

/** How far the ruler scrolls from start to end, in design pixels. */
export const RULER_TRAVEL = 500;

const decimalsOf = (n: number) => {
  const text = String(n);
  const dot = text.indexOf(".");
  return dot < 0 ? 0 : text.length - dot - 1;
};

/** The nearest 1, 2 or 5 times a power of ten at or above `raw`. */
export function niceStep(raw: number, wholeOnly: boolean): number {
  if (!(raw > 0)) return 1;
  const power = 10 ** Math.floor(Math.log10(raw));
  const m = raw / power;
  const n = m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10;
  const step = Number((n * power).toPrecision(6));
  return wholeOnly ? Math.max(1, step) : step;
}

export function dialScale(from: number, to: number): DialScale {
  const range = Math.abs(to - from) || 1;
  const whole = Number.isInteger(from) && Number.isInteger(to);
  // The card ticks in steps of 2 over a 92 travel, labels every 10.
  const step = niceStep(range / 46, whole);
  return {
    from,
    to,
    step,
    decimals: Math.max(decimalsOf(step), whole ? 0 : decimalsOf(from)),
    major: niceStep(range / 9.2, whole),
    unitPx: RULER_TRAVEL / range,
  };
}

/** The live value for a dial position (0 rest, 1 turned up). */
export const valueAt = (scale: DialScale, dial: number) =>
  scale.from + dial * (scale.to - scale.from);

/** The value as the readout shows it: snapped to the step, never below zero for positive dials. */
export function shownValue(scale: DialScale, value: number): string {
  let snapped = Math.round(value / scale.step) * scale.step;
  if (Math.min(scale.from, scale.to) >= 0) snapped = Math.max(0, snapped);
  return snapped.toFixed(scale.decimals);
}

/** The widest the readout gets, in characters, so the number never jitters sideways. */
export const readoutChars = (scale: DialScale) =>
  Math.max(
    shownValue(scale, scale.from).length,
    shownValue(scale, scale.to).length,
  );
