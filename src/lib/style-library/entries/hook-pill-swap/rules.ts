import type { StyleRule } from "../../format/style-definition";

const SOURCE =
  "Technique from the video-shotcraft card pill-chip-slot-cycle-handled (Apache-2.0).";

export const pillSwapRules: StyleRule[] = [
  {
    rule: "The pill sits inside the sentence and takes each word's real width, so the words on both sides are pushed apart and pulled back in.",
    why:
      "A sentence that makes room for the word feels alive and gives the word weight. The cost is that the width has to be measured, so it is measured on a canvas in Inter and again once the font has loaded. " +
      SOURCE,
  },
  {
    rule: "The width eases from one word to the next on every frame of the swap, never in a jump.",
    why:
      "The stretch is the only continuous motion in the piece. A width that snaps makes the sentence lurch sideways. " +
      SOURCE,
  },
  {
    rule: "The first swap waits 1.25 seconds, then one every 1.1 seconds, each taking 0.6 seconds on an in-out cubic.",
    why:
      "The opening rest lets the viewer recognise the sentence first. Easing both ends reads as a wheel starting and stopping; an ease-out alone looks flicked and makes the width jump too. On a short clip the whole pace speeds up evenly, to no more than about one and a half times. " +
      SOURCE,
  },
  {
    rule: "Faint neighbour words show above and below the pill, drift at half the speed of the wheel, and fade further mid swap.",
    why:
      "They say this is a list that will keep turning. Half speed reads as an outer ring further away; at the same speed the three rows slide as one block. " +
      SOURCE,
  },
  {
    rule: "The ghosts are at 22 percent instead of 13.",
    why: "The recipe draws on a plain light page. Over a moving take 13 percent disappears, and past 25 the ghosts read as three lines of text.",
  },
  {
    rule: "The pill words are smaller than the sentence: 22 to 30 in the recipe's units.",
    why:
      "The pill hangs off the sentence like a badge. The same size or larger reads as two titles fighting. " +
      SOURCE,
  },
  {
    rule: "Three to five words, the longest no more than twice the shortest.",
    why:
      "Past a two times difference the pill jumps so much the sentence swings side to side. " +
      SOURCE,
  },
  {
    rule: "One scale for the whole clip, fitted so the widest word still keeps the line inside 80 px margins.",
    why: "The recipe is laid out on a wide page. On a 1080 wide frame the line is fitted to its widest moment, so the type never changes size while the pill moves.",
  },
  {
    rule: "No icon in the pill, and the words are centred in it.",
    why: "The recipe pairs each word with an emoji, which renders at a different width on every device and breaks the measurement. Centred words keep the stretch even on both sides.",
  },
  {
    rule: "White text on a soft dark shade, an orange pill, and the line held above the face.",
    why: "The recipe is dark type and a dark pill on a light page. Over a take the sentence turns white with a local shade, and the pill takes a bright colour so it stays the focus.",
  },
  {
    rule: "The line rises out of a soft blur in 0.4 seconds and fades out in 0.2.",
    why: "The recipe starts already on screen. Dropped onto a take, a block needs an entrance and a quick exit so it does not pop.",
  },
];
