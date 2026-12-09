import type { StyleRule } from "../../format/style-definition";

export const letterCloseHookRules: StyleRule[] = [
  {
    rule: "The word starts with up to 0.9 em of extra space between its letters, capped so the spread word is at most 1500 px wide.",
    why: "From the Int roducing shot of the Bolt Forge video. The gaps have to be wide enough to read as a word pulled apart, and the outer letters may run a little off the frame but never far.",
  },
  {
    rule: "The spread holds for 0.22 s, then a spring closes it with about 7% overshoot, settled in about 0.6 s.",
    why: "The short hold lets the eye catch the gaps. The overshoot squeezes the letters a touch tighter than final and lets them relax, which is what makes the close feel springy instead of eased.",
  },
  {
    rule: "The letters are offset from their real tight positions, about the middle letter.",
    why: "The closed word is then exactly the browser's own spacing and kerning, with no jump when the motion ends.",
  },
  {
    rule: "Blur and a 7% scale clear on the same spring as the tracking.",
    why: "Focus and tracking arriving together is what makes it one move. On separate clocks the word closes and then sharpens, in two beats.",
  },
  {
    rule: "Letters fade in from the middle outwards over the first fifth of a second.",
    why: "The outer letters start furthest out, partly past the frame edge, so they arrive last and the word grows from its centre.",
  },
  {
    rule: "The word is Inter Black at -0.045 em, sized to about 900 px wide, up to 200 px tall. The sub line is 54 px semibold in the accent colour.",
    why: "Heavy against light is the contrast of the reference. The sub line is the only colour so the word stays the hero.",
  },
  {
    rule: "The sub line rises 22 px out of soft focus once the word has closed, not before.",
    why: "If it arrives during the close, the eye splits between two moving things.",
  },
];
