import type { StyleRule } from "../../format/style-definition";

const SOURCE =
  "Technique from the video-shotcraft card bezier-source-converge-merge (Apache-2.0).";

export const funnelMergeRules: StyleRule[] = [
  {
    rule: "Three beats: the curves connect, the sources are swallowed, then the curves go and only the result is left.",
    why:
      "Each beat starts and ends on its own, so the cause reads without a word said. " +
      SOURCE,
  },
  {
    rule: "Each curve draws on 0.045 of the shot after the one before, over 0.17 of it.",
    why: "With no gap the curves flash on together and lose the sense of being connected one by one.",
  },
  {
    rule: "Sources slide along their real curve, not in a straight line, over 40% of the shot, easing in and out.",
    why: "The middle stretch is the main beat. A linear slide turns it into a conveyor belt.",
  },
  {
    rule: "Each source shrinks slowly to a third over the first three quarters of its slide, then to nothing in the last quarter.",
    why: "Already small, it loses the rest at a faster rate in the last quarter, which is what reads as being swallowed. Moving the turn earlier makes it a steady shrink. It vanishes by size, not by fading.",
  },
  {
    rule: "As a source leaves its rest, its pill narrows to a round dot and its name fades, before the shrink takes it.",
    why: "The recipe's sources are round icons. Named pills are wide, and four of them sliding together would pile up into one bar on a narrow frame.",
  },
  {
    rule: "Accent packets with comet tails make two whole laps of each curve, each curve out of phase, brightest in the middle.",
    why: "Whole laps leave no packet stranded mid-way at the end. In phase they all arrive at once like a departure board.",
  },
  {
    rule: "The accent is only for packets and the merge ring. Sources and the result card stay in the chip colour.",
    why: "A coloured source steals the eye from the point everything flows into.",
  },
  {
    rule: "The curves erase from their start, the opposite way to how they drew, and only after every source is gone.",
    why: "Erasing first would leave sources hanging in the air.",
  },
  {
    rule: "The funnel runs top to bottom: sources across the top of a dark panel, the merge point below, and the point opens into the result card while everything moves up to centre it.",
    why: "The recipe runs left to right on a wide frame and ends on a centred badge with a caption. A 9:16 frame is narrow, so the flow is turned on its side and the badge becomes the result.",
  },
  {
    rule: "The panel sits on the chest by default and can move above the head; it never covers the face.",
    why: "Over a talking head the curves need a dark field to show, and the speaker stays in view.",
  },
];
