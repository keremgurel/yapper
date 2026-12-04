import type { StyleRule } from "../../format/style-definition";

const SOURCE = "From the draw-svg-trace card of video-shotcraft (Apache-2.0).";

export const traceCircleRules: StyleRule[] = [
  {
    rule: "The line runs one lap in 40 frames, slow off the start and slow into the close.",
    why:
      "Under 28 frames you cannot tell it is being drawn, past 60 it reads as a loading ring. " +
      SOURCE,
  },
  {
    rule: "A tapered head of three short dashes and a round nib ride the front of the line.",
    why:
      "Without a pen head it is a border getting longer. With one, someone is drawing it. " +
      SOURCE,
  },
  {
    rule: "Crop marks grow at the four corners first, 2 frames apart, and jump outward and fade when the loop closes.",
    why: "The first frame already says something gets drawn here. The recipe's dot paper behind them was left out, since over a take it is only noise.",
  },
  {
    rule: "At the close the line flares 5/6 thicker for 2 frames and settles back over 6.",
    why: "Without that beat the drawing has no full stop. " + SOURCE,
  },
  {
    rule: "The flare pushes the ink toward white, not toward black.",
    why: "The recipe darkens the line on white paper for contrast. Over a take the strongest contrast is light, so the push goes the other way.",
  },
  {
    rule: "The loop starts a little inside, ends a little outside, runs about a tenth of a lap past its start and leans 3 degrees.",
    why: "The recipe traces an exact card outline. Circling something in a take has no outline to match, and an exact ring reads as a UI ring, not a hand.",
  },
  {
    rule: "The line stays after the close instead of handing over to a hairline border.",
    why: "In the recipe the card's own edge takes over. Here there is no card, and the circle is the point, like the recipe's underline that stays once drawn.",
  },
  {
    rule: "The label inks in from frame 52, out of a 6 px blur and up 14 px, never before the loop closes.",
    why:
      "Content shown before the line finishes breaks the cause and effect of drawing. " +
      SOURCE,
  },
  {
    rule: "One circle at a time.",
    why:
      "Several things circled in a row read as a loading animation. " + SOURCE,
  },
  {
    rule: "The line and label carry a soft dark shadow, and the label sits on a pill of the ink colour.",
    why: "The recipe draws on plain paper. Over a busy take a bare line and bare words get lost.",
  },
  {
    rule: "After the close only a 0.9% push in remains, slow at both ends.",
    why: SOURCE,
  },
];
