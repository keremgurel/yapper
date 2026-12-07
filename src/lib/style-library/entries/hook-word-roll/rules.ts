import type { StyleRule } from "../../format/style-definition";

const SOURCE =
  "Technique from the video-shotcraft card vertical-word-roll-blur-cycle (Apache-2.0).";

export const wordRollRules: StyleRule[] = [
  {
    rule: "The start of the sentence never moves. Only the last word rolls.",
    why:
      "The eye stays on the reel. If the start shifts with each word, the list stops reading as one sentence. " +
      SOURCE,
  },
  {
    rule: "Each roll is seven parts fast-then-very-slow and three parts small overshoot, done in 0.55 seconds.",
    why:
      "The slow end reads as a mechanical drum and the overshoot is the click as it lands. A plain slide reads as a screen. " +
      SOURCE,
  },
  {
    rule: "Rolls start about a second apart, from 0.8 seconds in, and the last word holds 1.3 seconds before the whole line fades.",
    why:
      "The still part of each beat is reading time; a word that cannot be read did not need to be there. On a short clip the gap shrinks to no less than 0.75 seconds. " +
      SOURCE,
  },
  {
    rule: "Three rows show. The rows above and below blur only up and down, fade and flatten by distance.",
    why:
      "One row would read as a fade. The vertical blur is the depth of a drum, and it grows a little while the reel turns. " +
      SOURCE,
  },
  {
    rule: "The middle word stays grey while it rolls and turns to the accent only as it lands.",
    why:
      "The colour says this is the answer. Tinted halfway through a roll, every word looks like the answer. " +
      SOURCE,
  },
  {
    rule: "The start and the reel share the same size and weight, left aligned at the margin.",
    why: "Different sizes read as two things instead of one sentence. Left aligned on a tall frame, a longer word never pushes the start sideways.",
  },
  {
    rule: "When the start is too long for one line with the words, it goes on its own lines above and only the row below the middle shows.",
    why: "A 1080 wide frame fits about a dozen characters before the reel at hook size. With the start above, a row over the middle word would sit between them and split the sentence.",
  },
  {
    rule: "It sits above the face on a soft dark patch, white with a warm accent.",
    why: "The card is dark type on a light page. Over a take, light type on a local shade stays readable without covering the speaker.",
  },
];
