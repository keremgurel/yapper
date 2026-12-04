/** The creator's value and maximum as numbers, plus how to print them. */
export interface Reading {
  value: number;
  max: number;
  /** 0..1, where the needle settles. */
  fraction: number;
  /** Decimals the value was written with, so 8.4 counts as 0.0 ... 8.4. */
  decimals: number;
}

const toNumber = (text: string): number | null => {
  const cleaned = text.replace(/,/g, "").match(/-?\d+(\.\d+)?/);
  if (!cleaned) return null;
  const n = Number(cleaned[0]);
  return Number.isFinite(n) ? n : null;
};

/** Reads `62` and `100`. A missing or zero maximum means 100. Returns null when there is no number. */
export function parseReading(
  valueText: string,
  maxText: string,
): Reading | null {
  const value = toNumber(valueText);
  if (value === null) return null;
  const parsedMax = toNumber(maxText);
  const max = parsedMax && parsedMax > 0 ? parsedMax : 100;
  const dot = valueText.replace(/,/g, "").match(/\.(\d+)/);
  const decimals = dot ? Math.min(2, dot[1].length) : 0;
  return {
    value,
    max,
    fraction: Math.min(1, Math.max(0, value / max)),
    decimals,
  };
}

/** A number at the reading's precision, with thousands separators. */
export const formatValue = (n: number, decimals: number): string =>
  n.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

/** A tick label: short enough to sit inside the dial (1.5K, 2M). */
export function formatTick(n: number): string {
  const abs = Math.abs(n);
  const short = (v: number, unit: string) =>
    `${Number(v.toFixed(v < 10 ? 1 : 0))}${unit}`;
  if (abs >= 1e6) return short(n / 1e6, "M");
  if (abs >= 1e4) return short(n / 1e3, "K");
  return `${Number(n.toFixed(abs < 10 ? 1 : 0))}`;
}
