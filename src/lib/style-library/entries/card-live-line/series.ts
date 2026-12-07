/** A rising run that ends in a jump, used when the creator gives no series. */
export const DEFAULT_SERIES = [12, 15, 14, 18, 17, 21, 20, 24, 23, 27, 31, 90];

/** Reads `12, 15, 14, 30`. Fewer than two numbers falls back to the default run. Negatives become 0. */
export function parseSeries(text: string): number[] {
  const values = text
    .split(/[,;\s]+/)
    .filter((part) => part !== "")
    .map(Number)
    .filter(Number.isFinite)
    .map((n) => Math.max(0, n));
  return values.length >= 2 ? values : DEFAULT_SERIES;
}

/**
 * A smooth curve through `values` spread evenly over [0, span], monotone
 * between points (Fritsch and Carlson), so it never dips below a point it
 * passes and never goes negative.
 */
export function monotoneCurve(values: number[], span: number) {
  const n = values.length;
  const h = span / (n - 1);
  const delta = values.slice(1).map((v, i) => (v - values[i]) / h);
  const m = values.map((_, i) => {
    if (i === 0) return delta[0];
    if (i === n - 1) return delta[n - 2];
    return delta[i - 1] * delta[i] <= 0 ? 0 : (delta[i - 1] + delta[i]) / 2;
  });
  for (let i = 0; i < n - 1; i++) {
    if (delta[i] === 0) {
      m[i] = 0;
      m[i + 1] = 0;
      continue;
    }
    const a = m[i] / delta[i];
    const b = m[i + 1] / delta[i];
    const s = a * a + b * b;
    if (s > 9) {
      const t = 3 / Math.sqrt(s);
      m[i] = t * a * delta[i];
      m[i + 1] = t * b * delta[i];
    }
  }
  return (x: number): number => {
    const clamped = Math.min(span, Math.max(0, x));
    const i = Math.min(n - 2, Math.floor(clamped / h));
    const t = (clamped - i * h) / h;
    const t2 = t * t;
    const t3 = t2 * t;
    return (
      (2 * t3 - 3 * t2 + 1) * values[i] +
      (t3 - 2 * t2 + t) * h * m[i] +
      (-2 * t3 + 3 * t2) * values[i + 1] +
      (t3 - t2) * h * m[i + 1]
    );
  };
}
