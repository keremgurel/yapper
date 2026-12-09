import type { StyleRule } from "../../format/style-definition";

const SOURCE =
  "Taken from the prompt moment of the Bolt launch video, 6.9 to 10.8 s and 29 s.";

export const promptSendRules: StyleRule[] = [
  {
    rule: "Land, type, push, click, pull back: the box lands in half a second, the prompt types at 30 characters a second, then the camera pushes in on the send button, the cursor clicks, and the camera pulls back to the whole box.",
    why:
      SOURCE +
      " Each beat waits for the one before, so the eye is always on the one thing moving.",
  },
  {
    rule: "The camera push scales the whole scene 1.5 times about the send button's middle, on an ease-in-out over 0.75 s.",
    why: "Scaling about the button keeps it still on screen while everything else grows, which is what makes it read as a camera move toward it rather than a zoom.",
  },
  {
    rule: "The cursor is big, a dark arrow with a white outline, and glides in on a curve from below and to the right with a long settle before it presses.",
    why: "A phone-sized pointer must be several times the desktop one to read. A straight linear path looks robotic.",
  },
  {
    rule: "The click is a 70 ms press with the button sinking 10%, then a thin ring and a small scatter of accent and white dots.",
    why: "The burst says the click landed. Kept small so it stays a click and not a celebration.",
  },
  {
    rule: "After the click the send arrow turns into a stop square and the blue glow breathes, so the held box reads as working.",
    why: "The block has to end on a readable resting state; a sending box is the honest one.",
  },
  {
    rule: "Near-white frosted glass, 28 px corners, dark ink, a soft blue outer glow and one accent colour.",
    why:
      SOURCE +
      " Different from the dictation pill hook, which is a one-line voice pill with a warm glow and no click.",
  },
  {
    rule: "The untyped rest of the prompt is laid out clear, so words never jump to the next line mid-word.",
    why: "Typing into a box that reflows on every key looks broken.",
  },
];
