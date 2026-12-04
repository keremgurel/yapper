import type { StyleRule } from "../../format/style-definition";

const SOURCE = "From the pill-slot-cycle card of video-shotcraft (Apache-2.0).";

export const pillSlotRules: StyleRule[] = [
  {
    rule: "The start of the sentence never moves once it has arrived. Only the pill changes.",
    why:
      "The eye stays on the slot the whole time. If the sentence shifts with each pill, the list stops reading as one sentence. " +
      SOURCE,
  },
  {
    rule: "The pill sits on its own line under the sentence, centred, instead of at the end of the last line.",
    why: "On a 1080 wide frame a sentence start at hook size already fills a line, so a pill after it would wrap differently for every word. Its own line keeps the sentence still and lets each pill take its natural width.",
  },
  {
    rule: "One beat is 21 frames: the swap is done in the first 8 and the word rests for 13.",
    why:
      "The rest is the reading time. A swap longer than 12 frames shows two pills fighting. On a clip too short for every beat plus the hold, the beat shrinks to no less than 16 frames. " +
      SOURCE,
  },
  {
    rule: "The new pill comes up 120 px from below, tipped back 38 degrees, on a strong ease-out. The old one leaves 130 px up, tipped forward 34 degrees, speeding up as it fades.",
    why:
      "Arriving slows down and leaving speeds up, which reads as turning a page upwards. Leaving a little further than arriving makes the exit decisive. " +
      SOURCE,
  },
  {
    rule: "The motion blur is vertical only and follows the real speed: up to 14 px in, 12 px out, none at rest.",
    why:
      "Without it the swap reads as a hard cut. More than 20 px turns the middle frames into a smear. " +
      SOURCE,
  },
  {
    rule: "The pills roll through a strip that fades out a little above and below them.",
    why: "With the sentence stacked above the slot, a pill flying 130 px up would cross the words. The faded strip is the slot machine window, and it keeps the sentence clean.",
  },
  {
    rule: "The last line lands as plain text in the sentence's own size and weight, rising 90 px with the only overshoot of the piece, then holds for at least 45 frames.",
    why:
      "The overshoot is saved for the conclusion so it outranks the list. A larger last word reads as a new title rather than the end of the sentence. " +
      SOURCE,
  },
  {
    rule: "The last word waits 5 frames after the last pill starts to leave.",
    why: "In the recipe the two start together, which is fine on a plain page. Over video the blurred word and the leaving pill overlap into a smudge, so the word starts once the pill is mostly gone. Three frames still overlapped because the pill leaves on a strong ease-in.",
  },
  {
    rule: "Three to seven words of similar length.",
    why:
      "Past seven, viewers start counting. Words more than twice as long as each other make the pill jump in width. " +
      SOURCE,
  },
  {
    rule: "A soft dark scrim sits behind the words, and the whole hook stays above the face.",
    why: "The recipe draws dark type on a light page. Over a take the sentence is white and needs a local shade to stay readable without darkening the speaker.",
  },
];
