import type { StyleRule } from "../../format/style-definition";

export const weightPumpHookRules: StyleRule[] = [
  {
    rule: "One word pumps on three beats 0.4 s apart, from thin (250) to black (900), falling back almost to thin in between, and the third hit holds.",
    why: "Three is enough to feel like a rhythm of stress, the way the word is said. The hold leaves a readable, heavy end state.",
  },
  {
    rule: "Each hit rises in 0.07 s and falls over a quarter second, with a small 8% swell that dies away.",
    why: "A fast attack and slow release is what makes it feel like a beat. Equal up and down reads as a wobble.",
  },
  {
    rule: "The weight is set on Inter's variable axis, with the nearest hundred as the plain weight.",
    why: "The variable axis makes the pump glide. A host with only static weights still pumps, in steps.",
  },
  {
    rule: "The pumped word keeps a slot as wide as its heaviest form, with a little extra room either side.",
    why: "Otherwise every hit would shove the rest of the line sideways, which reads as jitter, not emphasis.",
  },
  {
    rule: "The pumped word is 14% bigger and in the accent colour; the other words stay at a steady medium weight in white.",
    why: "Black against medium only reads as contrast if the others hold still and light. Size and colour make the word findable at a glance on a phone.",
  },
  {
    rule: "The line rises into place out of soft focus first, so the pumps start on a settled line.",
    why: "Pumping while the words are still arriving makes two motions fight.",
  },
];
