import type { StyleRule } from "../../format/style-definition";

export const bigFirstWordRules: StyleRule[] = [
  {
    rule: "Only the first word shows at first, 2.3 times its final size, and it keeps coming closer by 6% while it holds.",
    why: "Technique from the video-shotcraft card lead-word-zoom-assemble (Apache-2.0). The viewer has to read that one word first, so it is read twice by the time the line settles.",
  },
  {
    rule: "The shrink and the slide into place share one curve and start together.",
    why: "From the same card. On separate curves the move reads as two beats, shrink then slide.",
  },
  {
    rule: "The line scales about the first word's centre and baseline, which never move.",
    why: "From the same card. Scaling about the middle of the line makes the baseline wobble in the last frames.",
  },
  {
    rule: "The other words are pushed in from half an em to the right, four frames apart, and fade in over two frames.",
    why: "From the same card. A longer fade makes them drift in instead of being pushed into their slots.",
  },
  {
    rule: "The hook lifts while the sub line rises under it, in the same window, then everything holds.",
    why: "The card ends on a crash zoom into the next shot. Over a talking head there is no next shot to hand to, so it ends on a hold, as the card suggests for a closing card.",
  },
  {
    rule: "The hook is left aligned, breaks into up to three lines and sits above the face.",
    why: "Changed for a tall frame: the card runs one line across a wide frame. Lines are broken before drawing so the first word's place is known.",
  },
  {
    rule: "The first word is the accent colour and nothing else is.",
    why: "The card colours exactly one word. Two coloured words leave the viewer unsure which to remember.",
  },
  {
    rule: "A long first word starts smaller so it never runs off the frame.",
    why: "Changed for a 1080 wide frame, where 2.3 times a long word would cut off its end.",
  },
];
