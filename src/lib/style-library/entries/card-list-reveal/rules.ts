import type { StyleRule } from "../../format/style-definition";

const SOURCE = "From the list-reveal card of video-shotcraft (Apache-2.0).";

export const listRevealRules: StyleRule[] = [
  {
    rule: "Two motions that never meet: each row finds its place in its own window, and the whole list drifts up at an even speed the whole time.",
    why:
      "Rows that land and stop leave the picture frozen between them. The drift keeps it alive while each row stays easy to read. " +
      SOURCE,
  },
  {
    rule: "Rows start 10 frames apart and each takes 24 frames, so two or three are moving at once.",
    why: "Ten frames is slow enough to read each row. At 4 frames the list lands as one block, past 16 the beat falls apart.",
  },
  {
    rule: "Each row grows from 82% to full size while it rises 44 px and comes into focus from an 8 px blur.",
    why: "Scale leads, so the row reads as coming into focus in place rather than flying up from below.",
  },
  {
    rule: "The landing overshoots about 1.5% on a soft back curve, and is fully opaque before it is halfway there.",
    why: "Too little to notice, but the row clicks into place. A bigger bounce on every row looks cheap.",
  },
  {
    rule: "The number chip lands 2 frames after its row and the detail on the right 4 frames after.",
    why: "A small follow makes each row feel like one object settling. The recipe's icons became numbers, since a creator's list has no icons.",
  },
  {
    rule: "The list drifts 96 px in total at about 0.8 px a frame, and does not come back at the end.",
    why: "Twice the row's rise, ten times slower, so it reads as breathing. Shorter clips drift less instead of faster.",
  },
  {
    rule: "One row is highlighted with a light surface and one sweep of light after it lands. The rest are dark.",
    why: "One thing you are talking about. Two highlights and the viewer looks for the difference.",
  },
  {
    rule: "The list sits below the face, 920 px wide, and six or seven rows get slimmer rows.",
    why: "The recipe is a sidebar next to a headline on a wide frame. Over a talking head the face owns the top half, so the list takes the chest and the headline is left out.",
  },
];
