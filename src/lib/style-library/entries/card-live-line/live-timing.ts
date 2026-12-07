import { HEAD_R } from "./plot-geometry";

/**
 * The oscilloscope-stream recipe of video-shotcraft (Apache-2.0) in its own
 * frames at 30 fps and its own pixels, with the landing beat of its
 * axis-rescale-shock sibling added after the stop.
 */
export const LIVE_TIMING = {
  /** The graticule opens from the middle over these frames. */
  onFrames: 16,
  /** The flow, in recipe pixels a frame, constant until the brake. */
  speed: 8,
  freeze0: 104,
  freeze1: 118,
  /** The head starts writing the spike on this frame. */
  spikeAt: 46,
  /** The spike's width in recipe pixels. */
  spikeWidth: 176,
  /** Before this frame everything fits the first axis. */
  preAxisFrame: 92,
  /** The axis swaps its scale here, for 14 frames, when the line broke out. */
  rescaleAt: 128,
  rescaleFrames: 14,
  /** The landing mark pops here after a rescale, or here when nothing broke. */
  landAt: 140,
  landAtCalm: 122,
  /** The last frame of the timeline; at least 36 frames of stillness before it. */
  end: 190,
} as const;

const easeOutCubic = (x: number) => 1 - (1 - x) ** 3;

/**
 * Where the write head is in the world (recipe pixels) on `frame`: a constant
 * flow, then an out-cubic brake whose first speed matches the flow, so the
 * stop has no jolt. World 0 sits at the plot's left edge on frame 0.
 */
export function worldAt(frame: number): number {
  const { speed, freeze0, freeze1 } = LIVE_TIMING;
  if (frame <= freeze0) return HEAD_R + frame * speed;
  const brake = (speed * (freeze1 - freeze0)) / 3;
  const t = Math.min(1, (frame - freeze0) / (freeze1 - freeze0));
  return HEAD_R + freeze0 * speed + brake * easeOutCubic(t);
}

/** The world the head has covered when it stops: the series is spread over this. */
export const WORLD_END = worldAt(LIVE_TIMING.freeze1);
