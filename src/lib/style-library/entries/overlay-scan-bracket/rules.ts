import type { StyleRule } from "../../format/style-definition";

export const scanBracketRules: StyleRule[] = [
  {
    rule: "The brackets fly in from 300 px out and speed up until they lock at 0.46 s, then bounce 18 px past the corner and back.",
    why: "An ease-out landing reads as the brackets drifting into place. Speeding up into the corner and overshooting reads as a lock.",
  },
  {
    rule: "All four brackets lock on the same frame, with a white flash on the brackets and a faint tint inside the box.",
    why: "One beat. Brackets landing one after another read as four separate effects.",
  },
  {
    rule: "The phrase arrives soft before the lock, and the single scan pass leaves it sharp behind the line.",
    why: "If the scan changes nothing it reads as decoration. Bringing the phrase into focus is what makes it look like the brackets found it.",
  },
  {
    rule: "One scan, top to bottom in 0.6 s, then it is gone.",
    why: "A looping scan line turns into a loading state and pulls the eye off the words.",
  },
  {
    rule: "The tag pops last, at the top left bracket, in sentence case on a solid accent chip of at least 42 px.",
    why: "It names what the brackets found, so it comes after they find it. Smaller than 40 px does not read on a phone.",
  },
  {
    rule: "Rounded elbows, one accent colour and white type, with a soft dark shadow on the brackets.",
    why: "Sharp thin corners, grids and numbers read as a sci-fi overlay. The shadow keeps a bright accent visible over a bright take.",
  },
  {
    rule: "While held, the brackets breathe 4 px in and out on a slow cycle.",
    why: "Frozen brackets look stuck to the screen. A small breath keeps them reading as locked onto something.",
  },
];
