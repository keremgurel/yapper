import type { StyleRule } from "../../format/style-definition";

const SOURCE =
  "Technique from the video-shotcraft card basic-3d-scene (Apache-2.0).";

export const spaceTourRules: StyleRule[] = [
  {
    rule: "Each card only has a pose. The camera is that pose undone in the opposite order: scale, then the Z, Y and X turns, then the move.",
    why:
      "Writing the camera from the card means a new stop is one line in the pose table, and the card lands square every time. " +
      SOURCE,
  },
  {
    rule: "Every stop adds a turn the one before did not have: the world swings 38 degrees, then the card lies on its side, then it tips back.",
    why: "Sliding sideways from card to card is a slideshow. The turn is what tells the viewer a new step has started. From the card.",
  },
  {
    rule: "Cards are tall, 900 by 1320, so each fills a phone frame with 90 px either side when the camera lands on it.",
    why: "The recipe's cards are wide for a 16:9 frame. On a phone the card is the whole screen while you read it.",
  },
  {
    rule: "Flights take 28 to 32 frames on a slow take-off and very soft landing, and each card holds at least 30 frames.",
    why: "Under 28 frames the turn cannot be followed. A longer block holds each card longer and leaves the flights alone, as the card advises when there is more to read.",
  },
  {
    rule: "Mid-flight the camera pulls back 30% more, then pushes in to land.",
    why: "Without the hop the camera hugs the card faces and the other cards never show. From the card.",
  },
  {
    rule: "While a card holds the camera creeps in 1.5% and its bar fills in the accent.",
    why: "A hold without either looks like a frozen frame. From the card.",
  },
  {
    rule: "Cards away from the camera dim to 22% and blur up to 7 px, never further.",
    why: "Below about 20% they disappear and the space goes flat. From the card.",
  },
  {
    rule: "The title rises letter by letter out of its line 8 frames before the camera lands, once per card.",
    why: "The words are already arriving as the card does. Revealing again on a second visit would read as a repeat. From the card.",
  },
  {
    rule: "The overview is solved from the cards, so three, four or five all fit above the closing line, and every card lights its outline in turn. The closing line is drawn flat on the frame, not hung in the world.",
    why: "The recipe frames three cards by hand for a wide frame and keeps them dim. Here the end is the payoff, so every step lights up together.",
  },
  {
    rule: "Skimming in drops the camera 58 degrees across the card face, and the card's parts hang 150 px above it with their own soft shadows, falling top first in overlapping drops.",
    why: "Technique from the video-shotcraft card graze-face-tour (Apache-2.0), folded in as one optional move. The shadow is what makes the hang read as height.",
  },
  {
    rule: "Motion blur averages up to 4 copies of the world across half a frame while flying.",
    why: "The recipe takes up to 8. In a live web view 4 keeps the frame rate and still smooths the fast turns.",
  },
  {
    rule: "It covers the whole frame with its own background while it plays.",
    why: "It is a cutaway, not something laid over a face. The flights need the full frame.",
  },
];
