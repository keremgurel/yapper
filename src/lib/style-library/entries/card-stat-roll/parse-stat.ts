/**
 * A number as it is written, split so it can be counted up: whatever comes
 * before the digits (a currency sign), the digits themselves and whatever
 * comes after (x, %, k, a unit).
 */
export interface ParsedStat {
  prefix: string;
  value: number;
  /** Digits after the point in the written number, kept while counting. */
  decimals: number;
  /** True when the written number groups thousands with commas. */
  grouped: boolean;
  suffix: string;
}

const NUMBER = /^(\D*?)(\d[\d,]*(?:\.\d+)?)(.*)$/;

/** Splits `text` into prefix, value and suffix, or null when it has no digits. */
export function parseStat(text: string): ParsedStat | null {
  const match = NUMBER.exec(text.trim());
  if (!match) return null;
  const [, prefix, digits, suffix] = match;
  const plain = digits.replace(/,/g, "");
  const value = Number(plain);
  if (!Number.isFinite(value)) return null;
  const point = plain.indexOf(".");
  return {
    prefix,
    value,
    decimals: point < 0 ? 0 : plain.length - point - 1,
    grouped: digits.includes(","),
    suffix,
  };
}

/** The stat written at `value`, with the same decimals, grouping, prefix and suffix as the target. */
export function formatStat(stat: ParsedStat, value: number): string {
  const fixed = value.toFixed(stat.decimals);
  const [whole, fraction] = fixed.split(".");
  const wholeText = stat.grouped
    ? whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",")
    : whole;
  return `${stat.prefix}${wholeText}${fraction ? `.${fraction}` : ""}${stat.suffix}`;
}
