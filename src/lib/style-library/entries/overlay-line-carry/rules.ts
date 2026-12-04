import type { StyleRule } from "../../format/style-definition";

const SOURCE =
  "From the line-carry-transition card of video-shotcraft (Apache-2.0).";

export const lineCarryRules: StyleRule[] = [
  {
    rule: "One line from start to end, no cut. The progress bar fills, runs on out of its card and draws the frame the result appears in.",
    why:
      "The viewer's eye never leaves the line, so the line itself is the transition. " +
      SOURCE,
  },
  {
    rule: "While the camera pans, the line grows exactly as fast as the camera moves, so the pen head stays pinned on screen.",
    why: "The recipe's one rule that cannot bend. If the pen lags or runs ahead, the viewer loses the line and with it the transition.",
  },
  {
    rule: "Every hand-over starts and ends at rest: the bar eases out, holds full for 6 frames while the check pops, the run-out starts and stops at zero speed, and the pan and the frame use the same in-out curve.",
    why: "A jump in speed at any join reads as a cut. " + SOURCE,
  },
  {
    rule: "The line only leaves because the bar is full.",
    why: "A line that starts from nothing reads as a screensaver. The step being done is the reason it runs on.",
  },
  {
    rule: "Square ends and hard corners, never rounded, one 8 px weight throughout.",
    why: "Rounded corners lose the drafting feel. " + SOURCE,
  },
  {
    rule: "The picture appears only once the frame is closed. The title may rise before the camera arrives.",
    why: "Content inside an open frame spends the suspense the line built. The title sits outside the frame, on the line as its baseline.",
  },
  {
    rule: "The pen head is the only dot of accent and fades out 6 frames after the frame closes.",
    why: "A leftover dot spoils the still hold at the end. " + SOURCE,
  },
  {
    rule: "The card, the title and the picture blur sideways at the camera's speed. The line and the pen stay sharp, and ticks grow under the line once it has passed.",
    why:
      "Mid pan the line is nearly all there is on screen. The ticks give the eye a sense of speed. " +
      SOURCE,
  },
  {
    rule: "The pan is one 1080 px view in 56 frames, half the recipe's distance in the same time.",
    why: "The recipe pans a 1920 view. A vertical frame is 1080 wide; keeping the recipe's time keeps its feel, and the slower speed keeps the pen easy to follow.",
  },
  {
    rule: "Everything sits in the upper part of the frame, on a soft dark band, with a light line on a dark card.",
    why: "Changed for a talking head: the recipe draws ink on paper across the whole frame. Over video the face stays clear and a light line reads on any background.",
  },
  {
    rule: "Use it once in a video, for the moment a step is done and the result is shown.",
    why: "A signature move. The second time the trick shows. " + SOURCE,
  },
];
