import type { StyleRule } from "../../format/style-definition";

export const sourceCardRules: StyleRule[] = [
  {
    rule: "A light paper card with near-black ink, not dark glass.",
    why: "It has to read as a printed source at a glance. Every other card in the library is dark glass; a citation that looks like the rest reads as your own claim.",
  },
  {
    rule: "The card rises from 220 px lower, tipped back 34 degrees and soft, and settles flat on a spring that rocks a little past flat.",
    why: "Tipped back it reads as being lifted up to the camera, like holding up a printout. Sliding in flat reads as a slide.",
  },
  {
    rule: "Publisher, headline and quote come up in reading order 0.1 s apart, out of soft focus.",
    why: "All at once is a wall of text. In order, the eye lands on who said it before what they said.",
  },
  {
    rule: "The marker sweeps the key phrase once, at 1.05 s, low behind the letters, and the phrase goes from grey to full ink.",
    why: "A highlight that is just there gets skimmed past. Watching it drawn is what points the eye at the phrase you are citing.",
  },
  {
    rule: "One highlight colour, a light one, and nothing else in colour on the card.",
    why: "Dark words have to stay readable on it, and a second colour turns the card into a design rather than a source.",
  },
  {
    rule: "Placeholder publishers are invented, and the badge is the publisher's first letter, never a logo.",
    why: "A real outlet's logo on an example invites a claim the creator did not make.",
  },
  {
    rule: "The second card peeks up and to the right, a tone deeper, with grey bars instead of text, and comes up a beat ahead.",
    why: "It says more than one source without asking to be read. Real text on it would compete with the front card.",
  },
];
