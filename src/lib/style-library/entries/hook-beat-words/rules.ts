import type { StyleRule } from "../../format/style-definition";

const SOURCE =
  "Technique from the video-shotcraft card beat-step-list-theme-cycle (Apache-2.0).";

export const beatWordsRules: StyleRule[] = [
  {
    rule: "Row, pill colour and field colour change on one clock, in the same frame.",
    why: `If any one of the three runs half a beat late, the moment reads as three separate animations instead of one beat. ${SOURCE}`,
  },
  {
    rule: "A beat is 18 frames: the jump takes the first 6 with a steep ease-out and the other 12 are still.",
    why: `Jump, do not slide. A longer jump or a softer curve turns the beat into a scrolling list. 0.6 seconds is about 100 beats a minute, so the beat length is the one setting to match to music. ${SOURCE}`,
  },
  {
    rule: "The list rests for one second before the first beat and holds the last colour for at least 38 frames.",
    why: `Without the rest the first beat reads as a glitch; without the hold there is no landing on the final look. On a short clip the beat shrinks, never under 12 frames, where words stop being readable. ${SOURCE}`,
  },
  {
    rule: "The pill never moves. The column moves under it, and the pill is a lens that redraws the rows inside it.",
    why: `A word changes ink and weight exactly as it crosses the pill's edge, never while it is still below. ${SOURCE}`,
  },
  {
    rule: "The pill squashes as it catches each word and flares in its own colour for about three frames.",
    why: `Without the squash the pill looks like a sticker changing colour; past 1.2 the bounce steals the beat. ${SOURCE}`,
  },
  {
    rule: "Each step is a matched pair of pill and field, and every field in a set is about as dark as the others.",
    why: `A jump in lightness reads as a screen flash rather than a new look. The three sets are our own colours. ${SOURCE}`,
  },
  {
    rule: "Each step also sets the word in its own Inter voice: heavy, light, tracked capitals, semibold.",
    why: "The recipe swaps typefaces per step so each beat feels like a different character. Inter is our only face, so the change is carried by weight, case and spacing.",
  },
  {
    rule: "The lead line sits above the pill instead of beside it, and the rows above the pill fade out under it.",
    why: "A lead and a pill side by side do not fit 1080 wide at a size that reads on a phone. Stacked, the column runs the height of the frame, which suits a vertical screen.",
  },
  {
    rule: "One type size for every word, as large as fits the widest word in its pill.",
    why: "Rows of equal height keep the step even. The pill's width still follows each word, so it never sits half empty.",
  },
  {
    rule: "The column repeats the list above and below itself.",
    why: `The list needs words under the last one so the final beat does not show an empty row. The recipe pads it with spare words; repeating the creator's own keeps the slot to one list. ${SOURCE}`,
  },
  {
    rule: "It covers the whole frame with its own field.",
    why: "It is a cutaway between talking, not an overlay on the face, and the colour changes are the point, so the field has to be the background.",
  },
];
