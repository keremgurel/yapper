import type { StyleRule } from "../../format/style-definition";

export const outlineFillHookRules: StyleRule[] = [
  {
    rule: "The outline draws on letter by letter, 0.045 s apart, each stroke tracing its own letter in 0.6 s.",
    why: "A wipe across the word reads as a reveal. Tracing each letter's edge reads as the word being drawn, which is the point of the look.",
  },
  {
    rule: "Only the outer edge of each letter is stroked; the seams where Inter's letter parts overlap are masked out.",
    why: "A plain stroke on Inter draws the joins inside letters like D and n, which looks broken at this size.",
  },
  {
    rule: "The fill rises from below the letters to past their tops in one second, slowing as it nears the top.",
    why: "Like a glass being filled, steady and then careful at the brim. A linear rise looks like a progress bar.",
  },
  {
    rule: "The liquid's surface is two out-of-step waves that slosh most at the middle of the rise and lie flat when full, with a soft white line on the front wave.",
    why: "The waves and the bright edge are what make it read as liquid instead of a colour wipe. A full word with a moving surface would never look settled.",
  },
  {
    rule: "The outline and the fill are one accent colour; the rest of the line is plain white bold under the word.",
    why: "One colour on the hero word keeps it the thing to read. The rest is set smaller and plain so it supports the word without competing.",
  },
  {
    rule: "The rest of the line rises in while the outline is still drawing.",
    why: "An empty outline is hard to read on a phone; the white line gives the viewer the hook to read while the word fills.",
  },
  {
    rule: "The big word is Inter Black, sized to about 940 px wide and at most 230 px tall.",
    why: "Outlines need heavy letters: on a lighter weight the inside of the letters is too thin to show the liquid rising.",
  },
];
