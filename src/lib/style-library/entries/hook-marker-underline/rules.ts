import type { StyleRule } from "../../format/style-definition";

export const markerUnderlineRules: StyleRule[] = [
  {
    rule: "The title settles first, then the marker draws after a beat of 6 frames.",
    why: "From the marker-underline-title card of video-shotcraft (Apache-2.0). Drawn while the title still moves, the stroke steals the title's moment.",
  },
  {
    rule: "The stroke draws left to right in 10 frames, fast off the mark and slower into the end.",
    why: "The card measured the source at 10 frames. Past 14 it reads as a loading bar, under 6 you cannot see which way the pen went.",
  },
  {
    rule: "The stroke sits right against the letters, 0.17em under them.",
    why: "The recipe pulled it up from -40 to -20 px at 118 px type before it read as emphasis. Further down it reads as a divider.",
  },
  {
    rule: "The stroke climbs slightly from left to right, with the marked words in italic.",
    why: "The card's known mistake: drawn falling to the right under an italic word, it looks fake at a glance.",
  },
  {
    rule: "The pen is thin at the touch-down, fullest in the middle and tapered at the lift, with a rough dry edge.",
    why: "From the card. An even width reads as a machine line, a smooth edge as a CSS border.",
  },
  {
    rule: "The title lines come in 4 frames apart over 22 frames with the snappy curve, out of soft focus.",
    why: "The recipe's two-line entrance, kept per line however many lines the title wraps to.",
  },
  {
    rule: "The stroke is 1.3 times as thick as the recipe's.",
    why: "The recipe's 0.12em pen is right on a plain page. Over a busy take it read thin, so it was thickened, keeping its centre where the recipe put it.",
  },
  {
    rule: "The marker is bright yellow by default and sits behind the letters, not multiplied into them.",
    why: "The recipe draws near-black ink multiplied into a white page. Over a take that would vanish, so the ink is bright and goes behind white type.",
  },
  {
    rule: "The title sits above the face with a soft dark pool behind it and a faint text shadow.",
    why: "The recipe centres the title on a plain page. On a vertical talking head the middle is the face, and white type needs help over a bright take.",
  },
  {
    rule: "The title creeps in to 1.015 over the shot, slow at both ends.",
    why: "From the recipe. Only the title moves; the take stays still.",
  },
];
