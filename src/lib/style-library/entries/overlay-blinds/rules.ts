import type { StyleRule } from "../../format/style-definition";

export const blindsRules: StyleRule[] = [
  {
    rule: "Twelve slats turn one after another in a wave, each on its own spring (damping 13, stiffness 75) that lands with a few degrees of overshoot.",
    why: "Technique from the video-shotcraft card wipe-transitions, blinds-slice (Apache-2.0). The overshoot is what makes a slat feel like it slapped into place.",
  },
  {
    rule: "The starts spread over 28 frames, wider apart at first and closer later.",
    why: "The recipe's own curve. Four or five slats are turning at once, so it reads as a wave and not a roll call.",
  },
  {
    rule: "The slats run across the frame and the wave travels top to bottom.",
    why: "The recipe uses upright slats moving left to right on a wide page. On a tall frame twelve wide slats are thick enough to read as slats; twelve upright ones would be thin strips.",
  },
  {
    rule: "One block closes and opens again: clear at its start, solid in the middle, clear at its end.",
    why: "The recipe swaps one page for another. Here the take is both pages, so placed over a cut the closed slats hide the cut.",
  },
  {
    rule: "A turning slat darkens toward its edge and catches one glint near 35 degrees, with a thin lit edge.",
    why: "Kept from the recipe. Without the light the slats look like flat stripes growing and shrinking.",
  },
  {
    rule: "The title is cut across the slats, so it arrives and leaves with them.",
    why: "Written on top it would float over the gaps. On the slats it is part of the surface that turns.",
  },
  {
    rule: "A hairline seam between closed slats, and a slight push in while the wave runs.",
    why: "The seams keep the closed wall reading as slats, like the recipe's grid lines. The push keeps the hold from looking frozen.",
  },
];
