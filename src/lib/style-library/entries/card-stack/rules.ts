import type { StyleRule } from "../../format/style-definition";

const SOURCE = "From the card-stack card of video-shotcraft (Apache-2.0).";

export const cardStackRules: StyleRule[] = [
  {
    rule: "First a stack, then the fan. The cards become one object before they become several.",
    why:
      "The viewer first takes in how many there are, then that each is different. " +
      SOURCE,
  },
  {
    rule: "Cards are dealt up from below the frame faster and faster, each on its own spring (damping 13, stiffness 150).",
    why: "Even gaps read as a roll call. Shrinking gaps read as one run.",
  },
  {
    rule: "Each landing presses the stack down 5 px, and the stack tightens 2% just before it fans.",
    why: "The weight comes from the press. Past 10 px the stack looks like a trampoline.",
  },
  {
    rule: "The fan opens once, on one shared spring (damping 20, stiffness 95), each card turning 6.5 degrees around a point below it.",
    why: "With the turning point inside the card it opens like a pinwheel. Below the card it opens like a hand of cards.",
  },
  {
    rule: "Cards overlap in the order they arrive and never change order.",
    why: "Changing the order between the stack and the fan makes the top card jump.",
  },
  {
    rule: "The middle card lifts 72 px with an outline and one sweep of light, and the line above rises after it.",
    why: "One card is the one you are talking about. Use an odd number of cards so it sits in the middle.",
  },
  {
    rule: "Seven cards at most, and the sideways step shrinks with more cards so the fan stays inside the frame.",
    why: "The recipe fans nine across a wide frame. A tall frame fits seven before the outer cards leave it.",
  },
  {
    rule: "No camera push or pull.",
    why: "The recipe moves the camera to frame the fan. Over a talking head that would move the speaker too.",
  },
];
