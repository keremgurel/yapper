import type { StyleRule } from "../../format/style-definition";

const SOURCE =
  "Technique from the video-shotcraft card collab-cursor-moves, cast-ensemble (Apache-2.0).";

export const cursorCrowdRules: StyleRule[] = [
  {
    rule: "Five cursors arrive one after another at frames 2, 7, 11, 16 and 22, each on a spring (damping 15, stiffness 80).",
    why:
      "Close arrivals that spread out read as people joining, not a cue firing. " +
      SOURCE,
  },
  {
    rule: "A name tag fades up and rises 12 px, starting 10 frames after its arrow sets off, and the person's face pops into the card's row 8 frames after.",
    why:
      "A tag that appears with the arrow reads as a sticker; one that arrives as the arrow slows reads as someone saying who they are. " +
      SOURCE,
  },
  {
    rule: "Each cursor drifts on two sines per axis at different speeds, up to about 66 px across and 52 px down, each with its own phase.",
    why:
      "One sine reads as a pendulum; two out of step read as a hand. " + SOURCE,
  },
  {
    rule: "The typist hangs on the insertion point and stops drifting while it types, 1.6 to 2.4 frames a letter with a little extra after each space, from frame 48.",
    why:
      "If the arrow and the caret were placed separately they would drift apart, and a steady hand is what typing looks like. " +
      SOURCE,
  },
  {
    rule: "From frame 98 the others gather round the card over 28 frames on a smooth curve, above its top edge and under its bottom edge, and keep a quarter of their drift.",
    why:
      "A crowd that freezes reads as a crashed app, and watchers that land on the typed line hide the thing they came to look at. " +
      SOURCE,
  },
  {
    rule: "Each person keeps one colour on the arrow, the tag and the card's face row for the whole block.",
    why:
      "Colour is who someone is; a change halfway reads as a new person. " +
      SOURCE,
  },
  {
    rule: "The crowd lives around the card in the lower part of the frame, two cursors above it and two below, and the card defaults to under the chin.",
    why: "The recipe spreads its cursors over a wide whiteboard. On a vertical take the face fills the middle, so the crowd keeps to the space around the card and never crosses the eyes. The typist flies up from below for the same reason, where the recipe sends it from the top.",
  },
  {
    rule: "No board, sticky notes, toolbar or camera push: only the cursors and one card over the take.",
    why: "The recipe draws a whole collaborative canvas. Over a person talking, the take is the canvas, and a push on the overlay alone would slide it off the face.",
  },
  {
    rule: "The card fades up in its first 12 frames, and its status turns from who is typing to how many are here two frames after the last letter.",
    why: "In the recipe the card is already on the board. Over live video it needs a short entrance, and the status change marks the moment the line is done.",
  },
];
