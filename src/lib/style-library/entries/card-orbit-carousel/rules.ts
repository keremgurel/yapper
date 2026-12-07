import type { StyleRule } from "../../format/style-definition";

const SOURCE =
  "Technique from the video-shotcraft card carousel-3d (Apache-2.0).";

export const orbitCarouselRules: StyleRule[] = [
  {
    rule: "A ring, not a row: the cards go round and come back, so there is no first or last card on screen.",
    why:
      "A row that slides has a start and an end. A ring can turn for as long as the list is talked about. " +
      SOURCE,
  },
  {
    rule: "The turn is half a steady spin and half a step: each card holds for 8 frames, then the ring glides one card along in 13 frames.",
    why: "All steady and nothing is ever read. All steps and the ring looks stuck between stops. Half and half keeps it moving and still lands on each card.",
  },
  {
    rule: "One step per card and exactly one turn, so the last frame meets the first and a long clip just keeps turning.",
    why: "A part turn ends with a jump. The recipe uses eight steps for eight cards; with fewer cards each step is simply wider.",
  },
  {
    rule: "Each card only turns around the upright axis, and both of its sides carry the same face.",
    why: "That is what keeps every card upright and never mirrored, even at the back of the ring.",
  },
  {
    rule: "The front card lights up within 26 degrees of the front: outline, number and glow turn the highlight colour, and it slides 30 px out toward the camera.",
    why: "A narrower window leaves the ring all grey mid glide; a wider one lights two cards at once.",
  },
  {
    rule: "The ring is set back by half of the drift during each hold, so the lit card sits dead centre in the middle of its hold.",
    why: "The recipe lets the front card sit a little left. With three cards the drift is much bigger, so we centre it.",
  },
  {
    rule: "Cards further back get up to 68% darker, and a tick dial lies flat under the ring and turns with it.",
    why: "The haze makes front and back obvious at a glance. We dropped the recipe's mirror floor, because over a take there is no floor to reflect in.",
  },
  {
    rule: "The camera never moves: a slight 9 degree look down, perspective about three times the radius.",
    why: "It is a gallery, not a ride. Over a talking head a moving camera would make the speaker feel like they move too.",
  },
  {
    rule: "The name under the ring follows the step, holding while the card holds and rolling up to the next one during the glide.",
    why: "Taking it from the true angle would make it flicker between two names mid glide.",
  },
  {
    rule: "The ring sits on the chest, below the face, scaled so the side cards stay about 80 px inside the frame, with a soft dark wash behind it.",
    why: "The recipe fills a wide frame. In 9:16 the face needs the top half, and white text needs the wash to read over a bright shirt.",
  },
  {
    rule: "The ring rises 70 px and fades in over 14 frames while the first card holds, then starts turning.",
    why: "The recipe has no start because it is a loop. Over a take it needs an entrance, and the first name should be readable before anything moves.",
  },
];
