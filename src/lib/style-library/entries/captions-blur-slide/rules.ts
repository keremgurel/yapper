import type { StyleRule } from "../../format/style-definition";

const SOURCE =
  "From the blur-slide card of video-shotcraft (Apache-2.0), measured on a 170 px title at 30 fps.";

export const blurSlideRules: StyleRule[] = [
  {
    rule: "Each word rises, comes into focus and fades in on one shared ease-out, starting the moment it is said.",
    why:
      "With three separate curves a word arrives while still soft and the softness reads as a mistake. " +
      SOURCE,
  },
  {
    rule: "A word starts 0.38 of the type size low and about a tenth of the type size out of focus, and settles in 20 frames.",
    why: "The recipe's 64 px rise and 18 px blur on 170 px type, kept as proportions. Its 22 frame title window was shortened to its 20 frame subtitle window because captions turn over faster than a title.",
  },
  {
    rule: "Words come in one at a time, never letter by letter.",
    why: "Letter by letter is too busy to read. Word by word follows the voice.",
  },
  {
    rule: "The caption is laid out whole from its first word, so the line never moves while it fills.",
  },
  {
    rule: "Grouping, punctuation and placement follow the plain white captions.",
  },
];
