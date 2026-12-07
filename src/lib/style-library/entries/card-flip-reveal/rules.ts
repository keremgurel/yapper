import type { StyleRule } from "../../format/style-definition";

const SOURCE =
  "Technique from the video-shotcraft card card-flip-reveal (Apache-2.0).";

export const flipRevealRules: StyleRule[] = [
  {
    rule: "The front and the back are a pair: what you did on the front, what it got you on the back.",
    why:
      'The turn itself answers "so what?". Turning over to something unrelated is just a fancy picture swap. ' +
      SOURCE,
  },
  {
    rule: "Each card leans back 10 degrees for 4 frames, flips to 194 degrees in 16 frames and springs back to 180 (damping 15).",
    why: "Without the lean it looks knocked over rather than turned. Without the overshoot it stops like a stopwatch.",
  },
  {
    rule: "One card every 12 frames, four at most.",
    why: "All at once reads as a wall turning over. One after another reads as results called out in a row.",
  },
  {
    rule: "The face darkens as it turns away, and a narrow band of light crosses it, strongest when the card is edge on.",
    why: "Light that follows the angle reads as a lamp on a turning card. A band on its own reads as a white stripe painted on.",
  },
  {
    rule: "Dark front, light back, so a row of dark cards becomes a row of bright results.",
    why: "The answer gets lit up. The colours are our own: a deep blue front, a warm white back and an orange result.",
  },
  {
    rule: "The result lands at 108% and settles to full size, and the label on the back rises 4 frames later.",
    why: "There is only one beat of attention after the turn, so the back holds one big number and one short line, nothing else.",
  },
  {
    rule: "The row sits on the chest, below the face, and the cards rise in before the first one turns.",
    why: "The recipe starts with the cards already on a wide stage. Over a talking head they need an entrance and must keep the face clear.",
  },
  {
    rule: "No mirror floor; a soft contact shadow under each card narrows as the card turns.",
    why: "The recipe stands the cards on a dark mirror. Over a take there is no floor, so only the shadow stays.",
  },
  {
    rule: "The row pushes in 3% over five seconds and then holds still.",
    why: "A slow push keeps the held results alive without moving the speaker, because only the cards scale.",
  },
];
