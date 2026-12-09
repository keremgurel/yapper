import type { StyleRule } from "../../format/style-definition";

export const statRollRules: StyleRule[] = [
  {
    rule: "Heavy against light: the number in Inter 800 at up to 300 px, the words either side in Inter 500 at 62 px, on one baseline.",
    why: "The contrast in weight and size is what makes it read as a headline stat and not a caption. Taken from the Up to 50x the usage card of the Bolt launch video.",
  },
  {
    rule: "The number counts up from zero on a curve that races through the low numbers and creeps onto the last ones, over 1.8 s.",
    why: "A linear count spends as long on 3 as on 48 and the eye never gets to the end. A fast start and long settle lands the real value where people are looking.",
  },
  {
    rule: "The number starts 16% too big and 18 px soft and pulls into focus as it counts, sharp a little before the last tick.",
    why: "A calm focus pull is what sets this apart from the score slam, which drops its number from in front of the camera with a ring. Here nothing hits anything.",
  },
  {
    rule: "The words drift 46 px in from either side out of 14 px of blur, the one before the number first, the one after it when the count is nearly done.",
    why: "The sentence assembles in reading order, and the last words land with the number instead of before it.",
  },
  {
    rule: "The final value is laid out from the first frame and the count is drawn over it, centred, with tabular digits.",
    why: "Without it the words beside the number move every time a digit is added.",
  },
  {
    rule: "The number shrinks to fit the line, and when that would take it under 200 px the words after it drop to a second line.",
    why: "Below that size the number stops being the biggest thing on screen, which is the whole point of the look.",
  },
  {
    rule: "A soft dark pool sits behind the line over footage and a 2.5% push runs through the hold.",
    why: "The pool keeps white type readable over a bright take without a box. The push keeps the held line from looking frozen.",
  },
];
