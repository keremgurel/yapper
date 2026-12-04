import type { StyleRule } from "../../format/style-definition";

const SOURCE =
  "From the integration-hub-map card of video-shotcraft (Apache-2.0).";

export const hubMapRules: StyleRule[] = [
  {
    rule: "The old page turns a full 180 degrees into the hub, in 35 frames, fast at first and slowing into place.",
    why:
      "A full turn reads as a new page, a partial one as a tilt. The recipe was cut from 70 frames to 35, and a flat linear turn starts and stops too hard. " +
      SOURCE,
  },
  {
    rule: "The turn never pauses at the edge. The edge only flashes, for 2 frames, gone within 4.",
    why: "A held glow at 90 degrees was cut in the recipe; one flash is enough.",
  },
  {
    rule: "Two beats: every app pops in on the same frame, then 10 frames later every pipe starts on the same frame and arrives in 9.",
    why: "All at once reads as everything connected in one go. Staggered pipes read as one deal at a time, and the recipe had that cut twice.",
  },
  {
    rule: "Once connected, bright comet pulses keep flowing from each app into the hub at 4.6 px a frame, each pipe out of phase.",
    why: "A still line shows a link but not that anything moves along it. Pulses in phase read as blinking.",
  },
  {
    rule: "The map sits on its own dark rounded panel below the face, and the edge flash stays inside it.",
    why: "The recipe owns a dark full frame. Over a talking head the pipes need a dark field to glow, and a full frame flash would white out the face.",
  },
  {
    rule: "Only the card scales back, from 1.3 to 1, on the recipe's camera curve. No pan, no zoom of the whole picture.",
    why: "The recipe pulls the camera back from 2.05x. Over a talking head that would move the speaker too.",
  },
  {
    rule: "Apps are rounded tiles with initials and the name under them, three across the top and one at each side.",
    why: "There are no logos, so the name has to be readable. The recipe's wide map is folded into a panel that fits a 1080 frame.",
  },
];
