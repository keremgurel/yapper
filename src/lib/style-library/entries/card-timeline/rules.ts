import type { StyleRule } from "../../format/style-definition";

export const timelineCardRules: StyleRule[] = [
  {
    rule: "The view pans so the stop being reached is always in the middle of the card, and the line draws on with the pan, a little ahead of it.",
    why: "A static row of five dates is a slide to read. Following the line tells the story in order, one stop at a time.",
  },
  {
    rule: "Each pan starts slow, runs quick through the middle and settles long onto the next stop, then holds there before moving on.",
    why: "A steady glide never lands on anything. The hold is when the stop is read.",
  },
  {
    rule: "A stop pops up the moment the line reaches it: the node springs past full size, a ring spreads from it and the date and words rise out of soft focus.",
    why: "If stops are there before the line, the line has nowhere to go and the pan reads as scrolling.",
  },
  {
    rule: "Only the current stop is in the accent, its node ringed in the card's colour; earlier stops go grey, smaller and dimmer, and their words fade out.",
    why: "One lit stop says where you are in the story. Earlier dates stay so the path behind is still there, but their words half cut off at the card's edge read as a mistake.",
  },
  {
    rule: "The time between stops stretches to fill the clip, from 0.7 to 1.2 s, and leaves a 1.4 s hold on the last stop.",
    why: "The story should end on its last stop, not run out of time halfway or sit still for seconds before it starts.",
  },
  {
    rule: "Dates are big and heavy, 92 px when they fit, all set at one size; what happened is 44 px under the line.",
    why: "The date is what the eye catches while the view moves. Mixed date sizes look like a mistake.",
  },
  {
    rule: "The card's contents fade out at its left and right edges over a faint ruled track.",
    why: "Stops cut off by a hard edge look broken. The ruled track shows where the line is going before it gets there.",
  },
];
