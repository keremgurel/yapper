import type { StyleRule } from "../../format/style-definition";

const SOURCE =
  "From the chip-grid-single-select-blackout card of video-shotcraft (Apache-2.0).";

export const chipSelectRules: StyleRule[] = [
  {
    rule: "The press is two states: one grey frame, then a linear turn to the picked colour over 5 frames.",
    why:
      "The grey frame reads as a finger going down and the turn as the app confirming it. Two grey frames read as a hover, and easing the turn makes it soft. " +
      SOURCE,
  },
  {
    rule: "The picked chip swells to 1.04 and back on a sine over 9 frames.",
    why: "Just enough to feel the press. At 1.1 it becomes a bouncing button that steals the moment.",
  },
  {
    rule: "The other chips drop to 18% and never move.",
    why: "If they shift, it looks like the page reloaded and the choice is lost. Dimmed in place they read as not chosen.",
  },
  {
    rule: "Chips rise from frame 8, 3 frames apart, and the press lands at frame 56, about a third of the way in.",
    why: "The options are all down within a second, leaving time to read them before the pick.",
  },
  {
    rule: "About 1.5 seconds after the press the rest clear, and the picked chip moves up to the question's line, back to the centre and down to 88%.",
    why: "Shorter and the picked state is rushed. Moving it back to the centre keeps it from looking dragged away.",
  },
  {
    rule: "Chip widths come from the text length, never from measuring the page.",
    why: "The move back to the centre is then exact for any option a creator types, as the recipe's fixed widths were.",
  },
  {
    rule: "Up to three options sit on one line, otherwise the first row takes the larger half, as the recipe's 3 and 2.",
    why: "The recipe's rows are wider than a tall frame, so a row that would leave the 940 px column wraps instead.",
  },
  {
    rule: "The result rises character by character from its own mask, and the note pops in after it with an overshoot.",
    why: "The recipe's crossed-out old price became an optional note, since most picks have one answer, not a discount.",
  },
  {
    rule: "It sits in the upper third, above the face, on a soft dark patch, with solid chips.",
    why: "The recipe is drawn on a white page. Over a take the question and result need the patch to stay readable, and the chips need a solid face.",
  },
  {
    rule: "No camera push.",
    why: "The recipe pushes in 1.5% while the options are read. Over a talking head that would move the speaker too.",
  },
];
