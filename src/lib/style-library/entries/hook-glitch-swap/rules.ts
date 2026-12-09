import type { StyleRule } from "../../format/style-definition";

export const glitchSwapHookRules: StyleRule[] = [
  {
    rule: "Each glitch lasts four frames, the last one six, and each ending holds clean for eleven frames in between.",
    why: "Short glitches read as a deliberate cut; long ones read as a broken video. The clean holds let each ending be read.",
  },
  {
    rule: "A glitch frame splits a red and a cyan copy apart and cuts the word into three to five bands shifted sideways, strongest in the middle of the glitch.",
    why: "RGB split and torn bands are the two signals people read as a glitch. Easing the strength in and out keeps it from looking like noise.",
  },
  {
    rule: "Every glitch frame comes from a seeded hash of the glitch and frame number.",
    why: "The block has to draw the same frame every time, in the preview, in the export and in the app.",
  },
  {
    rule: "Inside a glitch the frames flick between the old and new ending, leaning more to the new one as it runs.",
    why: "That flicker is the swap. A hard cut halfway through reads as a plain word change with an effect on top.",
  },
  {
    rule: "The real answer lands clean with a quick spring down from 1.1 times its size and turns the accent colour. The options before it stay white.",
    why: "The snap and the colour mark the payoff. If every option were coloured, the last one would not stand out.",
  },
  {
    rule: "The lead holds still above, smaller and bold; every ending is set at one size, fitted to the longest.",
    why: "With a size per word the line would breathe on every swap and pull the eye off the glitch.",
  },
];
