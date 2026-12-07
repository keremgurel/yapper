/**
 * The 3D bookkeeping of the space tour: a pose for each card, the camera as
 * the inverse of a pose, and where a point of the world lands on the frame.
 * Pure numbers, matching what the CSS transforms draw.
 */

/** Position in px, rotations in degrees, `s` a uniform scale. */
export interface Pose {
  x: number;
  y: number;
  z: number;
  rx: number;
  ry: number;
  rz: number;
  s: number;
}

export const POSE_KEYS = ["x", "y", "z", "rx", "ry", "rz", "s"] as const;

/** The depth of the frame's perspective. About three times the deepest card. */
export const PERSPECTIVE_PX = 2600;

const fixed = (n: number, digits: number) => n.toFixed(digits);

/** A card placed at its pose: scaled, turned Z then Y then X, then moved. */
export const poseTransform = (p: Pose): string =>
  `translate3d(${fixed(p.x, 2)}px,${fixed(p.y, 2)}px,${fixed(p.z, 2)}px) rotateX(${fixed(p.rx, 3)}deg) rotateY(${fixed(p.ry, 3)}deg) rotateZ(${fixed(p.rz, 3)}deg) scale(${fixed(p.s, 5)})`;

/**
 * The camera that looks straight at `c`: every step of `poseTransform`
 * undone in the opposite order. `tiltDeg` leans the view back afterwards,
 * for the low pass across a card.
 */
export const cameraTransform = (c: Pose, tiltDeg = 0): string =>
  `scale(${fixed(1 / c.s, 5)}) rotateX(${fixed(tiltDeg, 3)}deg) rotateZ(${fixed(-c.rz, 4)}deg) rotateY(${fixed(-c.ry, 4)}deg) rotateX(${fixed(-c.rx, 4)}deg) translate3d(${fixed(-c.x, 3)}px,${fixed(-c.y, 3)}px,${fixed(-c.z, 3)}px)`;

type Vec = [number, number, number];
const RAD = Math.PI / 180;

const rotX = ([x, y, z]: Vec, deg: number): Vec => {
  const c = Math.cos(deg * RAD);
  const s = Math.sin(deg * RAD);
  return [x, c * y - s * z, s * y + c * z];
};
const rotY = ([x, y, z]: Vec, deg: number): Vec => {
  const c = Math.cos(deg * RAD);
  const s = Math.sin(deg * RAD);
  return [c * x + s * z, y, -s * x + c * z];
};
const rotZ = ([x, y, z]: Vec, deg: number): Vec => {
  const c = Math.cos(deg * RAD);
  const s = Math.sin(deg * RAD);
  return [c * x - s * y, s * x + c * y, z];
};

/** A point in a card's own plane, placed in the world by the card's pose. */
export function toWorld(p: Pose, local: Vec): Vec {
  const scaled: Vec = [local[0] * p.s, local[1] * p.s, local[2] * p.s];
  const [x, y, z] = rotX(rotY(rotZ(scaled, p.rz), p.ry), p.rx);
  return [x + p.x, y + p.y, z + p.z];
}

/** Where a world point lands, in px from the middle of the frame. */
export function project(c: Pose, world: Vec): { x: number; y: number } {
  const moved: Vec = [world[0] - c.x, world[1] - c.y, world[2] - c.z];
  const [x, y, z] = rotZ(rotY(rotX(moved, -c.rx), -c.ry), -c.rz).map(
    (v) => v / c.s,
  ) as Vec;
  const k = PERSPECTIVE_PX / Math.max(1, PERSPECTIVE_PX - z);
  return { x: x * k, y: y * k };
}

/** The four corners of a `w` by `h` card at pose `p`, in the world. */
export const cardCorners = (p: Pose, w: number, h: number): Vec[] =>
  [
    [-w / 2, -h / 2, 0],
    [w / 2, -h / 2, 0],
    [w / 2, h / 2, 0],
    [-w / 2, h / 2, 0],
  ].map((corner) => toWorld(p, corner as Vec));
