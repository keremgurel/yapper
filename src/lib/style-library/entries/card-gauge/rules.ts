import type { StyleRule } from "../../format/style-definition";

const SOURCE =
  "From the gauge-readout-moves card of video-shotcraft (Apache-2.0), variant needle-sweep-selftest.";

export const gaugeRules: StyleRule[] = [
  {
    rule: "At ignition the needle swings the whole 270 degree arc in 12 frames before it shows the value.",
    why:
      "Only swinging to the value reads as a plain number. Showing the full range first makes the value feel measured. " +
      SOURCE,
  },
  {
    rule: "Every tick the needle passes lights up, then all of them dim back over 24 frames.",
    why: "From the card. The lit range is the self-test the viewer sees.",
  },
  {
    rule: "The needle falls back on a spring that overshoots the value by about 8 degrees, then swings onto it.",
    why: "From the card, which works out the damping from the distance so every value overshoots the same. Without the overshoot the needle reads as a digital display.",
  },
  {
    rule: "The readout counts up dim while the needle works and locks bright with a small overshoot on the frame the needle lands.",
    why: "The card pops the number in on that frame. Counting first was added so a viewer reads the number while it moves.",
  },
  {
    rule: "After 58 frames nothing moves.",
    why: "From the card, which locks the needle to a constant rather than letting the spring drift.",
  },
  {
    rule: "One gauge on a compact dark glass card, under the face on the chest or above the head.",
    why: "The card has three gauges side by side on a wide frame. Over a talking head one number at a time is what is being said, and three would not fit at a size a phone can read.",
  },
  {
    rule: "The card header and status words are gone. A small light pulses while testing and turns green when ready.",
    why: "The card's header names its own brand. The light keeps the testing to ready moment without words to read.",
  },
];
