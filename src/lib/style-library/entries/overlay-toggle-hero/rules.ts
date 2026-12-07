import type { StyleRule } from "../../format/style-definition";

const SOURCE =
  "Technique from the video-shotcraft card segmented-thumb-hero (Apache-2.0).";

export const toggleHeroRules: StyleRule[] = [
  {
    rule: "Four beats in order: the pointer slides in, it presses, the thumb slides, the new tick pops.",
    why:
      "Without the pointer the switch looks like it moved on its own, and without the pop the switch has no reward. " +
      SOURCE,
  },
  {
    rule: "The thumb slides in exactly 8 frames on an ease-out, its leading edge ahead of its trailing edge, then overshoots 1.5% and settles.",
    why: "Past about 14 frames it reads as a slowed down demo, under 5 it reads as a jump. The stretch and the settle give it weight. From the card.",
  },
  {
    rule: "The control floats up 200 px on a spring (damping 14, stiffness 120) and its shadow tightens as it lands.",
    why: "The shrinking shadow is what puts it down on a surface. From the card.",
  },
  {
    rule: "The pointer slides in from off frame over 24 frames, presses to 86% and back over 7, and a 3 px accent ring spreads from its tip over 12.",
    why: "A pointer that starts on screen or arrives in a straight line looks thrown in. The ring proves the press happened. From the card.",
  },
  {
    rule: "The new tick springs up (damping 10, stiffness 220) the frame the thumb lands, while the old one shrinks with its width over 6 frames.",
    why: "Shrinking the width too lets the old word slide back to the middle instead of leaving a gap. From the card.",
  },
  {
    rule: "Word colour follows the thumb continuously instead of flipping halfway.",
    why: "A flip halfway reads as a glitch on a slide this fast. From the card.",
  },
  {
    rule: "The icons became one tick in the accent colour beside whichever word is picked.",
    why: "Creators bring their own words, not drawn icons, and a coloured tick keeps the reward the card gets from its smiling icon.",
  },
  {
    rule: "With three options the thumb takes one step per press, a second press 40 frames after the first.",
    why: "The card warns that one 8 frame slide across two segments is too fast to see where it stopped.",
  },
  {
    rule: "960 by 190, 60 px from either edge, in a dark track with a white thumb, sitting above the face.",
    why: "The card's 1080 wide close-up on a wide frame keeps its proportions on a tall one. A dark track stays readable over any take without a scrim.",
  },
  {
    rule: "The pointer leaves a second after the last landing.",
    why: "The card ends on the pointer. Over a talking head a pointer left on screen keeps pulling the eye from the speaker.",
  },
];
