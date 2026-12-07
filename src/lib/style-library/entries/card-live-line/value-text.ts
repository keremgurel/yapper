/** The creator's final value, split so live numbers can be printed the same way. */
export interface ValueText {
  /** Text before the number, like `$`. */
  prefix: string;
  /** The number itself, with its magnitude applied (48.2K is 48200). */
  value: number;
  /** K, M or B when the creator wrote one. */
  magnitude: "" | "K" | "M" | "B";
  decimals: number;
  /** The number as written, prefix and magnitude included. */
  head: string;
  /** Words after the number, like `views`. */
  tail: string;
}

const SCALE = { "": 1, K: 1e3, M: 1e6, B: 1e9 } as const;
const PATTERN = /^(\D*?)(\d[\d,]*(?:\.\d+)?)\s*([kKmMbB](?![a-zA-Z]))?(.*)$/;

/** Reads `48.2K views` or `$12,480`. Returns null when there is no number. */
export function parseValueText(text: string): ValueText | null {
  const match = text.trim().match(PATTERN);
  if (!match) return null;
  const [, prefix, digits, mag = "", rest] = match;
  const magnitude = mag.toUpperCase() as ValueText["magnitude"];
  const plain = digits.replace(/,/g, "");
  const value = Number(plain) * SCALE[magnitude];
  if (!Number.isFinite(value)) return null;
  const dot = plain.match(/\.(\d+)/);
  return {
    prefix,
    value,
    magnitude,
    decimals: dot ? Math.min(2, dot[1].length) : 0,
    head: `${prefix}${digits}${mag}`,
    tail: rest.trim(),
  };
}

/** `n` printed the way the final value was written: same prefix, magnitude and decimals. */
export function formatLike(n: number, like: ValueText | null): string {
  if (!like) return formatShort(n);
  const scaled = n / SCALE[like.magnitude];
  const body = scaled.toLocaleString("en-US", {
    minimumFractionDigits: like.decimals,
    maximumFractionDigits: like.decimals,
  });
  return `${like.prefix}${body}${like.magnitude}`;
}

/** A short axis number: 40, 1.5K, 2M. */
export function formatShort(n: number, prefix = ""): string {
  const abs = Math.abs(n);
  const short = (v: number, unit: string) =>
    `${prefix}${Number(v.toFixed(v < 10 ? 1 : 0))}${unit}`;
  if (abs >= 1e9) return short(n / 1e9, "B");
  if (abs >= 1e6) return short(n / 1e6, "M");
  if (abs >= 1e3) return short(n / 1e3, "K");
  return `${prefix}${Number(n.toFixed(abs < 10 ? 1 : 0))}`;
}
