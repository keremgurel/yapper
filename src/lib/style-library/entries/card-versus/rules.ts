import type { StyleRule } from "../../format/style-definition";

export const versusRules: StyleRule[] = [
  {
    rule: "Both cards fly in from off the sides, speeding up, leaning into the move and soft, and hit each other in the middle at 0.4 s.",
    why: "Speeding up into the hit is what makes it a collision. Cards that ease into place read as a slideshow.",
  },
  {
    rule: "On the hit the cards squash 7% against each other, bounce apart past their spots and settle, and the pair shakes 9 px for a few frames.",
    why: "Without the squash and the bounce the cards just stop. The small shake sells the weight without moving the take.",
  },
  {
    rule: "The vs badge falls in from 2.4 times its size on the hit, turned, and springs to rest over the seam, ringed in dark so it sits on top of both cards.",
    why: "The badge is the beat. Arriving before the hit it reads as a label, after it as an afterthought.",
  },
  {
    rule: "The flash is a round glow, a short bright seam and one thin ring flattened along the cards' line, all from the middle, gone in half a second.",
    why: "A full frame flash over the speaker reads as a glitch in the take.",
  },
  {
    rule: "About a second after the hit the winner grows 5% and takes the accent outline, glow and check; the loser shrinks 6% and loses half its strength and colour.",
    why: "The comparison needs a moment to read before the answer. Dimming the loser makes the verdict readable even with sound off.",
  },
  {
    rule: "The accent colour is only on the winner. Cards are dark glass with white titles and grey detail lines.",
    why: "If both sides carry colour the eye has no answer to land on.",
  },
  {
    rule: "Both titles share one size, up to 70 px, wrapping onto a second line rather than shrinking, and the side of each card toward the badge keeps 92 px clear.",
    why: "A bigger title on one side reads as the winner before the verdict. Text running under the badge was cut off in the first draft.",
  },
];
