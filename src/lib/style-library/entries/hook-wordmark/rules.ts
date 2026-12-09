import type { StyleRule } from "../../format/style-definition";

export const wordmarkHookRules: StyleRule[] = [
  {
    rule: "The name is one line: the first word Inter ExtraBold, the second Inter Light in the accent colour.",
    why: "From the bolt forge lockup in the Bolt Forge video. Heavy against light gives the name a mark-like shape with one colour.",
  },
  {
    rule: "The first word lands alone and centred, down from 1.22 times its size on a spring with a slight settle.",
    why: "The heavy word is the anchor of the mark; it gets its own beat before the rest builds off it.",
  },
  {
    rule: "The second word types on at 0.07 s a letter with an accent caret, while the whole line glides from the first word centred to the lockup centred.",
    why: "Typing reads as the name being written. Untyped letters keep their space so nothing reflows; the glide keeps the line centred as it grows without a jump.",
  },
  {
    rule: "The caret blinks twice after the last letter and is gone before the hold.",
    why: "A caret left on screen makes the name look unfinished.",
  },
  {
    rule: "The tagline rises in last, 42 px medium in a softer shade of the name colour.",
    why: "It is supporting text: small and quiet so the name stays the mark.",
  },
  {
    rule: "An optional frosted white plate turns the type near black, for a branded intro card.",
    why: "The reference sets dark type on light. Off by default, so the lockup works over any take without a box.",
  },
];
