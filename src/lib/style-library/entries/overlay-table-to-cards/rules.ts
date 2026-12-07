import type { StyleRule } from "../../format/style-definition";

const SOURCE =
  "Technique from the video-shotcraft card canvas-materialize-moves, panel-to-canvas (Apache-2.0).";

export const tableToCardsRules: StyleRule[] = [
  {
    rule: "The boxes tick one at a time, 10 frames apart, each popping on a stiff spring (damping 11, stiffness 300) while the tick draws over 7 frames.",
    why:
      "The ticks say which rows are about to move. Ticked all at once they read as a list that was already done. " +
      SOURCE,
  },
  {
    rule: "Each row lifts first, 2% bigger with a deeper shadow for 4 frames, then flies. Rows leave 6 frames apart.",
    why: "Without the lift a row reads as deleted, not moved. Leaving together reads as copy and paste; more than 12 frames apart the last one looks left behind.",
  },
  {
    rule: "The flight follows an arc on one spring (damping 17, stiffness 95, mass 0.9), and the size follows the position 3 frames late.",
    why: "A straight line reads as sliding. The late size gives the card weight, the body first and the shape after it.",
  },
  {
    rule: "The arc rises 130 px over the higher end, not the card's 220.",
    why: "In a 9:16 panel under the chin the flight is about half as long, so a smaller rise keeps the same curve and keeps the card off the face.",
  },
  {
    rule: "The row face is gone before the card face appears: the row fades out between 8% and 40% of the size change, the card fades in between 50% and 80%.",
    why: "Seeing both at once in the middle of the flight gives the trick away. The colour, corners and size change smoothly underneath.",
  },
  {
    rule: "Cards land with a small tilt (-2.5, 1.8, -1.2, 2.2, -1.6 degrees) and squash 3% for 6 frames.",
    why: "All the same angle reads as a grid; past 4 degrees it reads as a mistake. The squash is the landing.",
  },
  {
    rule: "A row's place stays behind as a dashed outline with its title crossed out.",
    why: "If the list looks untouched after the flight, the move reads as a copy.",
  },
  {
    rule: "Motion blur only while flying, along the direction of travel, at most 14 px.",
    why: "It sells the speed of the arc and is gone the moment the card rests.",
  },
  {
    rule: "One dark panel the width of the frame holds both the board and the list, board on top.",
    why: "The card puts the list beside a wide board. A tall frame has room under the chin for one column, so the cards fly up a short way instead of across the face.",
  },
  {
    rule: "No cursor, no button and no camera push.",
    why: "The card clicks each box and a button with a pointer and pushes in slowly. Here the boxes tick themselves while the creator talks, and a push would swell the panel, not move a camera.",
  },
  {
    rule: "Three to five rows, and the cards shrink to share the board's width.",
    why: "Fewer than three is not a list; more than five makes cards too narrow to read on a phone.",
  },
];
