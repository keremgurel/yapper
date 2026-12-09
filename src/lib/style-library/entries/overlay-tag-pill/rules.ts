import type { StyleRule } from "../../format/style-definition";

export const tagPillRules: StyleRule[] = [
  {
    rule: "The first tag types out as plain white text with a caret, one character every 0.055 s, then waits a beat of 0.22 s.",
    why: "Typing reads as you naming the topic right now. Without the beat the chip forms before the word has been read.",
  },
  {
    rule: "The chip grows out from behind the words while the words stay put and turn dark, then the dot pops in and the chip bounces once.",
    why: "If the words jump into a new box it reads as a cut. Growing the chip around them reads as the text turning into a tag.",
  },
  {
    rule: "The bounce starts at 0.86 of full size and springs a few percent past it, never more.",
    why: "A big bounce reads as a cartoon button. A small one is enough to say the tag has become something you can tap.",
  },
  {
    rule: "The other chips deal in from low on the right, turned 16 degrees and soft, 0.26 s apart, and spring flat into place while the first chip glides over to make room.",
    why: "Dealt like cards they read as more of the same kind of thing. Popping in place they read as a new section.",
  },
  {
    rule: "Only the first chip is solid accent; the others are dark glass with an accent dot.",
    why: "One accent colour on one chip keeps the main topic first. Three solid chips are three equal shouts.",
  },
  {
    rule: "At most three tags of up to 22 characters, packed in centred rows no wider than 980 px.",
    why: "More chips turn into a tag cloud nobody reads in one glance. Rows keep each chip at 68 px type.",
  },
];
