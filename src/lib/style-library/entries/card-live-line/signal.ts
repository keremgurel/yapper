import { LIVE_TIMING, WORLD_END, worldAt } from "./live-timing";

/**
 * The recipe's waveform and its spike, as pure functions of world x in
 * recipe pixels. The creator's series is the trend under them.
 */
const S0 = worldAt(LIVE_TIMING.spikeAt);
const SW = LIVE_TIMING.spikeWidth;
export const SPIKE_START = S0;
export const SPIKE_END = S0 + SW;
const SC = S0 + SW * 0.5;

const gauss = (x: number, c: number, w: number) =>
  Math.exp(-(((x - c) / w) ** 2));

/** A sharp main pulse 2.2 times the normal swing, with a small warning bump before and an aftershock after. */
export const bump = (x: number) =>
  2.2 * gauss(x, SC, 26) +
  0.45 * gauss(x, SC - 62, 18) +
  0.6 * gauss(x, SC + 48, 20);

/** 0..1, how deep into the main pulse `x` is. */
export const burstK = (x: number) => Math.min(1, bump(x) / 2.2);

/** The recipe's four summed sines: a pure function, never random. */
export const wave = (x: number) =>
  0.34 * Math.sin(x * 0.019) +
  0.27 * Math.sin(x * 0.047 + 1.7) +
  0.18 * Math.sin(x * 0.011 + 4.2) +
  0.11 * Math.sin(x * 0.083 + 2.3);

/** The wobble doubles inside the spike, as in the recipe. */
const inSpike = (x: number) => gauss(x, SC, SW * 0.45);

/** The wobble eases out over the last stretch so the line lands exactly on the final value. */
const calmEnd = (x: number) => Math.min(1, Math.max(0, (WORLD_END - x) / 240));

/** How big the wobble is next to the spike, as a share of one spike unit. */
const WAVE_SHARE = 0.33;

/** The signal in spike units (trend excluded): wobble plus spike. */
export const swing = (x: number) =>
  WAVE_SHARE * wave(x) * (1 + 0.6 * inSpike(x)) * calmEnd(x) + bump(x);

/** The world x of the spike's highest point. */
export const PEAK_X = (() => {
  let best = S0;
  for (let x = S0; x <= S0 + SW; x += 0.5) if (swing(x) > swing(best)) best = x;
  return best;
})();
