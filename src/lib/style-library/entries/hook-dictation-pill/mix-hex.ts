/** A colour `t` of the way from hex `a` to hex `b`, as CSS `rgb()`. */
export function mixHex(a: string, b: string, t: number): string {
  const rgb = (hex: string) =>
    [0, 1, 2].map((i) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16));
  const from = rgb(a);
  const to = rgb(b);
  return `rgb(${from.map((v, i) => Math.round(v + (to[i] - v) * t)).join(",")})`;
}
