const channels = (hex: string): [number, number, number] => {
  const h = hex.replace("#", "");
  const full =
    h.length === 3
      ? h
          .split("")
          .map((c) => c + c)
          .join("")
      : h.slice(0, 6);
  const n = parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

/** Two hex colours mixed in RGB, as a CSS `rgb()`; written per frame so any frame can be drawn on its own. */
export function mixHex(a: string, b: string, t: number): string {
  const x = channels(a);
  const y = channels(b);
  const k = Math.min(1, Math.max(0, t));
  const at = (i: number) => Math.round(x[i] + (y[i] - x[i]) * k);
  return `rgb(${at(0)},${at(1)},${at(2)})`;
}
