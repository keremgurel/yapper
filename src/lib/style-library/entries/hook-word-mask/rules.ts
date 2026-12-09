import type { StyleRule } from "../../format/style-definition";

export const wordMaskHookRules: StyleRule[] = [
  {
    rule: "The gradient only shows inside the letters of one huge Inter Black word.",
    why: "Keeps it apart from the Gradient shift background, which fills the screen. Here the word is a window and the take stays visible around it.",
  },
  {
    rule: "Two colours close on the wheel, with a pale sheen band where they meet, at a slight slant.",
    why: "The sheen is what makes the motion visible; two plain colours drifting look static at a glance. Close colours blend clean, far ones go muddy in the middle.",
  },
  {
    rule: "The gradient drifts sideways at a steady 240 px a second from the first frame and never stops, repeating without a seam.",
    why: "The word should look alive while it holds. Steady motion reads as light; easing in and out would look like the word is being pushed around.",
  },
  {
    rule: "The word lands from 1.16 times its size on a long expo curve, out of soft focus, in under a second.",
    why: "A short, confident settle like the Bolt Forge titles. Any longer reads as a slow zoom, and any bigger runs the word off the frame.",
  },
  {
    rule: "The line under it rises in at 0.8 s, when the word has all but stopped, in plain white semibold.",
    why: "Two moving things at once split the eye. The plain white line also gives the colourful word something calm to sit on.",
  },
];
