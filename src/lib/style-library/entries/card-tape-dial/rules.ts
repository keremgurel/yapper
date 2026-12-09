import type { StyleRule } from "../../format/style-definition";

export const tapeDialRules: StyleRule[] = [
  {
    rule: "The tape is already flying when it appears and brakes onto the value as a damped spring (damping ratio 0.85), overshooting by about a seventh of a major step before it settles.",
    why: "Starting from rest reads as a slider being dragged. Starting fast reads as a flick, and the small overshoot is what makes it feel like a physical tape with weight.",
  },
  {
    rule: "It travels five major steps, about 1000 px, and the ticks blur with speed, up to 5 px.",
    why: "Less travel and the flick has no speed to lose; sharp ticks at full speed strobe.",
  },
  {
    rule: "The marks suit the value: a numbered tick every 1, 2 or 5 times a power of ten, chosen so about five numbers sit below the value, with ten or five small steps between.",
    why: "One fixed ruler cannot show both 7.5 hours and 10,000 steps.",
  },
  {
    rule: "The pointer never moves. It is the one accent on screen and glows once the tape has settled.",
    why: "Everything else moves past it, so it is where the eye rests and where the value is read.",
  },
  {
    rule: "The big value does not count along with the tape. It lands once the tape is braking, 12% big and soft, and resolves crisp above the pointer.",
    why: "A readout tracking the tape flickers through the overshoot (7.6, then 7.5), which looks like a mistake.",
  },
  {
    rule: "A light frosted tape with dark ink, fading out at both ends, against white type above and below it.",
    why: "It reads like a real ruler and sets this apart from the dark glass gauge and the curved dial countdown on the same shelf.",
  },
];
