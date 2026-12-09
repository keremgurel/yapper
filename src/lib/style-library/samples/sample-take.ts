import type { TimedWord } from "../format/content-spec";
import { STAND_IN_SCREEN } from "./stand-in-screen";

/**
 * What every preview is drawn on. All of it is made for the library: a
 * generated still of a presenter who does not exist, a drawn screen and a
 * made-up line. No creator's footage or numbers.
 *
 * The take is the still with a slow, handheld-like push (speaker.mp4, made
 * from speaker.jpg with ffmpeg zoompan) so previews are never frozen. A path is relative to the host's public
 * folder (`public/style-samples/` in the web app, linked into the runner).
 */
export const SAMPLE_TAKE = "style-samples/speaker.mp4";
/** A still of the same presenter, for places that need one frame. */
export const SAMPLE_FRAME = "style-samples/speaker.jpg";
/**
 * What fills a layout's picture box: a made-up dashboard whose numbers count
 * up and whose line draws in, so a layout preview has motion in its box.
 * Rendered from `style-runner/src/SampleScreen.tsx`.
 */
export const SAMPLE_CLIP = "style-samples/stand-in-screen.mp4";
/** The same dashboard tall and dark, for layouts where the clip fills the frame and captions sit on it. */
export const SAMPLE_CLIP_TALL = "style-samples/stand-in-screen-tall.mp4";
/** Stacked in a narrow column, for a half-width box such as side by side. */
export const SAMPLE_CLIP_NARROW = "style-samples/stand-in-screen-narrow.mp4";
export const SAMPLE_SCREENSHOT = STAND_IN_SCREEN;

const LINE =
  "This is where your words show. Two or three at a time, right as you say them. Change the look and they follow.";
const SECONDS_PER_WORD = 0.27;

/** The sample line with even timing, about the pace of someone talking to camera. */
export const SAMPLE_WORDS: TimedWord[] = LINE.split(" ").map((text, index) => ({
  text,
  start: Number((index * SECONDS_PER_WORD).toFixed(2)),
  end: Number(((index + 1) * SECONDS_PER_WORD).toFixed(2)),
}));
