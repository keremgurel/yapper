import type { StyleRule } from "../../format/style-definition";

const SOURCE =
  "From the glow-flyline-moves card of video-shotcraft (Apache-2.0), variant flyline-arc.";

export const flylineRules: StyleRule[] = [
  {
    rule: "The line grows from the first card to the second in 22 frames on an ease-out, starting 10 frames in.",
    why:
      "It reads as one number causing the other, not two numbers side by side. " +
      SOURCE,
  },
  {
    rule: "A bright head with a halo and a short comet tail leads the line, and is removed the moment it lands.",
    why: "From the card. Fading the head to zero still leaves something drawn, so it is taken away and the frame truly holds still.",
  },
  {
    rule: "The core is dim at the tail and bright at the head, then evens out over 10 frames after landing.",
    why: "From the card. The core is cut into butt-ended pieces because round ends stack into beads where the tail fades.",
  },
  {
    rule: "On the landing frame the second card's outline lights up in 6 frames, settles to a quarter over 12, and one ring spreads out for 14.",
    why: "From the card. The leftover quarter keeps the card marked as reached.",
  },
  {
    rule: "A soft glow behind the second card swells once on the landing frame, 1 + 1.6 times as bright and 12% larger, then settles.",
    why: "Borrowed from the card's orb-flyline-relay variant. It must start on the same frame as the pulse; two frames late and it no longer reads as an answer.",
  },
  {
    rule: "Everything has stopped moving 1.7 seconds in.",
    why: "From the card, which finishes all motion by frame 50 of a single line and then holds.",
  },
  {
    rule: "The first card sits upper left and the second lower right, below the face on the chest by default.",
    why: "The recipe lays its cards across a wide dashboard. A tall frame has room for two cards and an arc only below the face, or above the head with Height around 420.",
  },
  {
    rule: "The line leaves the first card's side and lands on the second card's top edge, with the recipe's curve shape scaled to that distance.",
    why: "The recipe runs centre to centre over picture-only cards. Here the cards carry numbers, so the line would cross them.",
  },
  {
    rule: "Strokes are about a quarter thicker than the recipe's, and a faint dark line runs under the glow.",
    why: "The recipe draws on a dark page. Over a bright take a white line with no underlay disappears, which the card itself warns about.",
  },
  {
    rule: "One line between two cards, no relay to a third, no backdrop blur and no darkened dashboard behind.",
    why: "The recipe relays to a third card and dims a dashboard. Over a talking head the speaker is the background; the cards are a solid dark glass so they stay readable without blurring the take.",
  },
];
