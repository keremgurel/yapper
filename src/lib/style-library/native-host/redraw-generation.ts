/**
 * Which drawing of a block is current. A block is drawn again from nothing
 * whenever its time goes backwards (a scrub back, a loop, playback restarting),
 * so nothing painted at a later moment can stay on the page behind it.
 *
 * In the Mac editor a page whose window was not key kept the fanned cards it
 * had painted near the end while the live cards moved in front of them.
 */
export interface RedrawState {
  time: number;
  generation: number;
}

/** Half a frame at 30 fps: smaller steps back are rounding, not a seek. */
const BACKWARDS_S = 1 / 60;

export function nextRedraw(
  previous: RedrawState | undefined,
  time: number,
): RedrawState {
  if (!previous) return { time, generation: 0 };
  const wentBack = time < previous.time - BACKWARDS_S;
  return {
    time,
    generation: wentBack ? previous.generation + 1 : previous.generation,
  };
}

/**
 * The frame with each block's key carrying its drawing, so React mounts a
 * fresh copy when the generation moves on. `states` lives with the page.
 */
export function keyedForRedraw<B extends { key: string; time: number }>(
  blocks: B[],
  states: Map<string, RedrawState>,
): B[] {
  return blocks.map((block) => {
    const state = nextRedraw(states.get(block.key), block.time);
    states.set(block.key, state);
    return { ...block, key: `${block.key}:${state.generation}` };
  });
}
