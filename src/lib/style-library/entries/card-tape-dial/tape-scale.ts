/**
 * The ruler printed on the tape: a major tick with a number every `major`
 * units and `minors` smaller steps between, picked from the value so about
 * five numbers sit below it on the tape.
 */
export interface TapeScale {
  major: number;
  /** Small steps per major step. */
  minors: number;
  /** Decimals to print the major numbers with. */
  decimals: number;
}

/** Pixels between two major ticks. */
export const MAJOR_PX = 210;

const decimalsOf = (n: number): number => {
  const text = String(n);
  const point = text.indexOf(".");
  return point < 0 ? 0 : text.length - point - 1;
};

/** The largest of 1, 2 or 5 times a power of ten at or under `x`. */
export function niceFloor(x: number): number {
  if (!(x > 0)) return 1;
  const power = 10 ** Math.floor(Math.log10(x));
  const mantissa = x / power;
  const step = mantissa >= 5 ? 5 : mantissa >= 2 ? 2 : 1;
  return Number((step * power).toPrecision(6));
}

export function tapeScale(value: number): TapeScale {
  const major = niceFloor(Math.abs(value) / 5);
  const mantissa = Math.round(major / 10 ** Math.floor(Math.log10(major)));
  return {
    major,
    minors: mantissa === 5 ? 5 : 10,
    decimals: decimalsOf(major),
  };
}

export interface Tick {
  /** Pixels from the pointer, negative to the left. */
  x: number;
  kind: "major" | "half" | "minor";
  /** The printed number, on major ticks only. */
  label?: string;
}

/** Thousands grouped with commas, decimals kept as asked. */
export function formatNumber(value: number, decimals: number): string {
  const [whole, fraction] = value.toFixed(decimals).split(".");
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return fraction ? `${grouped}.${fraction}` : grouped;
}

/** Every tick within `halfWidth` px of the pointer when the tape reads `reading`. Nothing under zero. */
export function ticksAt(
  reading: number,
  scale: TapeScale,
  halfWidth: number,
): Tick[] {
  const step = scale.major / scale.minors;
  const pxPerUnit = MAJOR_PX / scale.major;
  const reach = halfWidth / pxPerUnit;
  const first = Math.ceil((reading - reach) / step);
  const last = Math.floor((reading + reach) / step);
  const ticks: Tick[] = [];
  for (let i = Math.max(0, first); i <= last; i += 1) {
    const at = i % scale.minors;
    const kind =
      at === 0 ? "major" : scale.minors === 10 && at === 5 ? "half" : "minor";
    ticks.push({
      x: (i * step - reading) * pxPerUnit,
      kind,
      label:
        kind === "major" ? formatNumber(i * step, scale.decimals) : undefined,
    });
  }
  return ticks;
}
