import type { StyleRule } from "../../format/style-definition";

const SOURCE = "From the score-slam card of video-shotcraft (Apache-2.0).";

export const scoreSlamRules: StyleRule[] = [
  {
    rule: "Hang, slam, burst, settle, read. The card hangs in front of the camera for 9 frames, falls in 6, and everything else waits for the landing.",
    why: "The weight comes from the hang before the fall. " + SOURCE,
  },
  {
    rule: "The fall speeds up until it hits (ease-in), from 2.6 times its size down to 0.965, then springs back to full size (damping 14, stiffness 260).",
    why: "An ease-out landing reads as setting it down. Only an ease-in reads as slamming.",
  },
  {
    rule: "While it hangs the card is half see-through and soft, up to 10 px of blur, and sharp on landing.",
    why: "A sharp card that close to the camera does not read as coming from in front of it.",
  },
  {
    rule: "On landing the card squashes for 3 frames around its bottom edge, 6% wider and 8.5% shorter, then springs back.",
    why: "Taken from the impact-burst-kit card of the same recipe. It adds the squash the uniform scale alone does not show.",
  },
  {
    rule: "Ring, shards, sparks, shake and flash all start on the landing frame.",
    why: "One beat. Spread over several frames they read as separate effects.",
  },
  {
    rule: "The ring spreads from 120 to 1500 px on a fast curve but fades on plain time, with a faint white pressure band just inside it.",
    why: "With both on the fast curve it fades as soon as it opens. The pressure band is impact-burst-kit's fix for a ring over a bright picture. Its full disk turned the speaker's face milky, so here it is a thin band at 0.4.",
  },
  {
    rule: "Glass and gold shards and thin sparks, never solid dark blocks or a heavy black ring.",
    why: "The recipe's first try with dark dust and a thick ring read as stickers.",
  },
  {
    rule: "The shake is 18 px for 5 frames, mostly up and down, and moves only the card and its burst.",
    why: "The recipe shakes the whole screen. Over a talking head the take stays still, so only the block shakes.",
  },
  {
    rule: "The 2 frame flash is a round glow around the card, not the whole frame.",
    why: "A full frame white flash over the speaker's face reads as a glitch in the take.",
  },
  {
    rule: "The number lands a second time 3 frames after the card, the label 6 frames after, and a line in the burst colour wipes under the number at 13.",
    why: "The recipe lands its two score digits at 3 and 6 and wipes a gold line under the winner. One number and its label take those beats.",
  },
  {
    rule: "One card, 920 px wide, above the head by default or on the chest, never over the face once it has landed.",
    why: "The recipe's card is 1240 px wide in the middle of a wide frame. On a tall frame the face is in the middle.",
  },
  {
    rule: "Use it once or twice in a video, for the one number said with weight.",
    why: "A third slam makes none of them hit. " + SOURCE,
  },
];
