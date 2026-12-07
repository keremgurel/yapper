import { cardCorners, project, type Pose } from "./space-math";

/** A tall card that fills a phone frame with 90 px either side when the camera arrives. */
export const CARD_W = 900;
export const CARD_H = 1320;

const pose = (p: Partial<Pose>): Pose => ({
  x: 0,
  y: 0,
  z: 0,
  rx: 0,
  ry: 0,
  rz: 0,
  s: 1,
  ...p,
});

/**
 * Where the cards float, in the order the camera visits them. Each stop
 * adds a turn the one before did not have: the world swings left, then the
 * frame lies on its side, then it tips back, then a mix. They zigzag down
 * in two columns so the overview is as tall as a phone.
 */
export const STATIONS: readonly Pose[] = [
  pose({}),
  pose({ x: 1500, y: -350, z: -650, ry: -38 }),
  pose({ x: 150, y: 1500, z: -850, rz: 90 }),
  pose({ x: 1650, y: 1800, z: -500, rx: 26 }),
  pose({ x: 820, y: 3250, z: -700, ry: 30, rz: -8 }),
];

/** The part of the frame the overview fills, in px from its middle. */
export interface FitBox {
  top: number;
  bottom: number;
  halfWidth: number;
}

/** Full frame minus margins, or the top part when a line sits below. */
export const overviewBox = (withLine: boolean): FitBox => ({
  top: -960 + 190,
  bottom: withLine ? 1400 - 960 : 1730 - 960,
  halfWidth: 540 - 110,
});

const bounds = (camera: Pose, poses: readonly Pose[]) => {
  const points = poses.flatMap((p) =>
    cardCorners(p, CARD_W, CARD_H).map((corner) => project(camera, corner)),
  );
  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  return {
    left: Math.min(...xs),
    right: Math.max(...xs),
    top: Math.min(...ys),
    bottom: Math.max(...ys),
  };
};

/**
 * The overview stop: one camera far enough back that every card is in
 * `box`. Solved from the cards rather than written down, so three, four or
 * five cards each get a framed poster.
 */
export function overviewPose(poses: readonly Pose[], box: FitBox): Pose {
  const camera = pose({
    x: poses.reduce((sum, p) => sum + p.x, 0) / poses.length,
    y: poses.reduce((sum, p) => sum + p.y, 0) / poses.length,
    z: poses.reduce((sum, p) => sum + p.z, 0) / poses.length,
    s: 3,
  });
  const wantX = 0;
  const wantY = (box.top + box.bottom) / 2;
  for (let i = 0; i < 12; i += 1) {
    const b = bounds(camera, poses);
    camera.x += ((b.left + b.right) / 2 - wantX) * camera.s;
    camera.y += ((b.top + b.bottom) / 2 - wantY) * camera.s;
    camera.s *= Math.max(
      (b.right - b.left) / (2 * box.halfWidth),
      (b.bottom - b.top) / (box.bottom - box.top),
    );
  }
  return camera;
}

/** For tests and checks: the overview's footprint on the frame. */
export const overviewBounds = bounds;
