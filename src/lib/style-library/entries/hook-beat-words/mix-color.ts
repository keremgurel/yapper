export type Rgb = readonly [number, number, number];

export const hexRgb = (hex: string): Rgb => [
  parseInt(hex.slice(1, 3), 16),
  parseInt(hex.slice(3, 5), 16),
  parseInt(hex.slice(5, 7), 16),
];

/** Channel by channel from `a` to `b`, so the pill and the field change on the same curve. */
export const mixRgb = (a: string, b: string, t: number): Rgb => {
  const pa = hexRgb(a);
  const pb = hexRgb(b);
  return [0, 1, 2].map((i) =>
    Math.round(pa[i] + (pb[i] - pa[i]) * t),
  ) as unknown as Rgb;
};

export const css = (c: Rgb, alpha = 1): string =>
  alpha >= 1
    ? `rgb(${c.join(",")})`
    : `rgba(${c.join(",")},${Math.max(0, alpha).toFixed(3)})`;

export const lighten = (c: Rgb, k: number): Rgb =>
  c.map((v) => Math.round(v + (255 - v) * k)) as unknown as Rgb;

export const darken = (c: Rgb, k: number): Rgb =>
  c.map((v) => Math.round(v * (1 - k))) as unknown as Rgb;
