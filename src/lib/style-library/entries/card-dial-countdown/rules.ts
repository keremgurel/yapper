import type { StyleRule } from "../../format/style-definition";

const SOURCE =
  "Technique from the video-shotcraft card countdown-arc-scatter (Apache-2.0).";

export const dialCountdownRules: StyleRule[] = [
  {
    rule: "The number is shown inside a range: bigger numbers sweep past first and the dial stops on yours.",
    why:
      "A number on its own is a claim. Falling from many to few, it carries its own argument. " +
      SOURCE,
  },
  {
    rule: "The numbers before yours fall in shrinking steps (like 45, 35, 28, 22, 17, 10 before a 5), built from your number.",
    why: "Uneven steps read as a real gauge; even steps read as a ruler. The card hard-codes one countdown, so the steps are scaled to whatever number the creator says.",
  },
  {
    rule: "All numbers on the dial are the same size and weight, and each is turned to lie along the arc.",
    why:
      "Mixed sizes read as a chart instead of a dial sweeping past. " + SOURCE,
  },
  {
    rule: "A 3 degree wind-up over 5 frames, then one spring from 99 degrees to 0 (damping 12, stiffness 60) that overshoots about 2 degrees and stops.",
    why:
      "The brake and one small bounce are what make it land. Past 4 degrees of overshoot it reads as a toy. " +
      SOURCE,
  },
  {
    rule: "Numbers fade in and out by angle: fully seen within 48 degrees of the top, gone past 70.",
    why:
      "No mask is needed and the numbers turn into view instead of popping. " +
      SOURCE,
  },
  {
    rule: "Ticks turn with the numbers and the accent pointer follows at 0.35 of their speed.",
    why:
      "Two speeds make a face and a hand. At the same speed it reads as one picture spinning. " +
      SOURCE,
  },
  {
    rule: "Your number leaves the top as the dial settles and travels into the first place of the line over 20 frames, growing and turning upright on the same curve.",
    why:
      "One element changes from reading to words with no pause between, which is the whole point of the move. " +
      SOURCE,
  },
  {
    rule: "The other numbers go out of focus where they stand, 4 frames before yours leaves, and never move.",
    why:
      "Moving them would compete with the one number that travels. " + SOURCE,
  },
  {
    rule: "The words fade in from soft focus in overlapping windows 4 frames apart, and only the last word turns to the accent.",
    why:
      "Overlap makes one sentence instead of a queue of words, and the single colour change lands the sentence. " +
      SOURCE,
  },
  {
    rule: "The dial sits under the face, on a 520 px radius, with the line left-aligned under its top.",
    why: "The card draws a wide dial across a landscape frame with a centred title. On a vertical talking head the face takes the middle, so the dial moves down and shrinks, and a left edge gives your number a fixed landing spot whatever the line says.",
  },
  {
    rule: "White numbers over a soft dark wash from just above the dial to the bottom edge.",
    why: "The card is ink on light paper. Over video the numbers need to be light, and the wash keeps them readable on a bright shirt without boxing them in.",
  },
  {
    rule: "The dial's frame labels and the line of small print under the title are left out.",
    why: "They were the demo's own furniture. The creator's line is the only text.",
  },
];
