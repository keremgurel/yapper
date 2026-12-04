/**
 * Where the hub, the apps and the pipes sit on the panel, in panel pixels.
 * The recipe's 16:9 map (two apps above the hub's corners, one straight
 * above, one at each side) is folded into a 960 x 620 panel: the hub low in
 * the middle, three apps across the top, one at each side.
 */
export const PANEL = { width: 960, height: 620 } as const;
export const HUB = { cx: 480, cy: 430, width: 380, height: 220 } as const;
export const TILE = 104;
/** The widest an app name may run under its tile. */
export const LABEL_W = 190;

type Point = readonly [number, number];
export type SlotName = "left" | "topLeft" | "top" | "topRight" | "right";

const hubLeft = HUB.cx - HUB.width / 2;
const hubRight = HUB.cx + HUB.width / 2;
const hubTop = HUB.cy - HUB.height / 2;
/** Top pipes start under the label, which sits under the tile. */
const UNDER_LABEL = 120 + TILE / 2 + 52;
const CORNER = 40;

const SLOTS: Record<SlotName, { at: Point; route: Point[] }> = {
  left: {
    at: [100, 500],
    route: [
      [100 + TILE / 2, 500],
      [hubLeft, 500],
    ],
  },
  topLeft: {
    at: [220, 120],
    route: [
      [220, UNDER_LABEL],
      [220, 400],
      [hubLeft, 400],
    ],
  },
  top: {
    at: [480, 120],
    route: [
      [480, UNDER_LABEL],
      [480, hubTop],
    ],
  },
  topRight: {
    at: [740, 120],
    route: [
      [740, UNDER_LABEL],
      [740, 400],
      [hubRight, 400],
    ],
  },
  right: {
    at: [860, 500],
    route: [
      [860 - TILE / 2, 500],
      [hubRight, 500],
    ],
  },
};

/** Which places are used for one to five apps, left to right. */
const LAYOUTS: SlotName[][] = [
  [],
  ["top"],
  ["left", "right"],
  ["left", "top", "right"],
  ["left", "topLeft", "topRight", "right"],
  ["left", "topLeft", "top", "topRight", "right"],
];

export interface PipeGeometry {
  slot: SlotName;
  /** Centre of the app tile. */
  node: Point;
  /** SVG path from the app to the edge of the hub. */
  d: string;
  /** The same path as close points, for its length and for points along it. */
  samples: Point[];
  length: number;
}

/** A route of straight runs whose one corner is rounded with a quadratic curve, like the recipe's pipes. */
function sampleRoute(route: Point[]): { d: string; samples: Point[] } {
  if (route.length === 2) {
    const [a, b] = route;
    return { d: `M ${a[0]} ${a[1]} L ${b[0]} ${b[1]}`, samples: [a, b] };
  }
  const [a, corner, b] = route;
  const toward = (from: Point, to: Point, by: number): Point => {
    const len = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1;
    return [
      from[0] + ((to[0] - from[0]) / len) * by,
      from[1] + ((to[1] - from[1]) / len) * by,
    ];
  };
  const p1 = toward(corner, a, CORNER);
  const p2 = toward(corner, b, CORNER);
  const curve: Point[] = Array.from({ length: 17 }, (_, s) => {
    const u = s / 16;
    return [
      (1 - u) ** 2 * p1[0] + 2 * (1 - u) * u * corner[0] + u ** 2 * p2[0],
      (1 - u) ** 2 * p1[1] + 2 * (1 - u) * u * corner[1] + u ** 2 * p2[1],
    ];
  });
  return {
    d: `M ${a[0]} ${a[1]} L ${p1[0]} ${p1[1]} Q ${corner[0]} ${corner[1]} ${p2[0]} ${p2[1]} L ${b[0]} ${b[1]}`,
    samples: [a, ...curve, b],
  };
}

const polyLength = (points: Point[]) =>
  points.reduce(
    (sum, p, i) =>
      i === 0
        ? 0
        : sum + Math.hypot(p[0] - points[i - 1][0], p[1] - points[i - 1][1]),
    0,
  );

export function hubLayout(count: number): PipeGeometry[] {
  const names = LAYOUTS[Math.max(0, Math.min(5, count))];
  return names.map((slot) => {
    const { at, route } = SLOTS[slot];
    const { d, samples } = sampleRoute(route);
    return { slot, node: at, d, samples, length: polyLength(samples) };
  });
}

/** The point `distance` along a pipe from the app end, for the spark at the growing tip. */
export function pointAlong(pipe: PipeGeometry, distance: number): Point {
  let rest = Math.max(0, distance);
  const pts = pipe.samples;
  for (let i = 1; i < pts.length; i += 1) {
    const a = pts[i - 1];
    const b = pts[i];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (rest <= len) {
      const k = len === 0 ? 0 : rest / len;
      return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
    }
    rest -= len;
  }
  return pts[pts.length - 1];
}
