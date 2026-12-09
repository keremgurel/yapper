/** Made-up values for a month that ends well, as shares of the chart height. */
export const CHART_POINTS = [
  0.08, 0.14, 0.11, 0.24, 0.31, 0.27, 0.42, 0.48, 0.58, 0.63, 0.78, 0.92,
];

export interface Point {
  x: number;
  y: number;
}

export function chartPoints(w: number, h: number): Point[] {
  return CHART_POINTS.map((v, i) => ({
    x: (i / (CHART_POINTS.length - 1)) * w,
    y: h * (1 - v),
  }));
}

/** A smooth line through the points (Catmull-Rom turned into cubic curves). */
export function smoothPath(points: Point[]): string {
  if (points.length < 2) return "";
  let d = `M${points[0].x},${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];
    const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 };
    const c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 };
    d += ` C${c1.x},${c1.y} ${c2.x},${c2.y} ${p2.x},${p2.y}`;
  }
  return d;
}
