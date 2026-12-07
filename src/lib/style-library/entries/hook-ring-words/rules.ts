import type { StyleRule } from "../../format/style-definition";

const SOURCE =
  "Technique from the video-shotcraft card word-relay-geometry (Apache-2.0).";

export const ringWordsRules: StyleRule[] = [
  {
    rule: "Each of the three words gets geometry of its own: a spinning ring, then three rings that lock, then a metal shine with no shape at all.",
    why:
      "The shapes argue for the words. Three plain cards cut together read as a list; a world per word reads as a build. " +
      SOURCE,
  },
  {
    rule: "Each word has about two seconds, and the next one comes in 6 frames before the last has gone.",
    why:
      "Two seconds is the least that lets a viewer read the word and see its shape. Under 3 frames of overlap reads as a hard cut; over 12 the two words fight. " +
      SOURCE,
  },
  {
    rule: "A word arrives in 14 frames, pushing in from 1.06 out of soft focus, and leaves in 10, shrinking to 0.86 and losing focus.",
    why:
      "Leaving faster than arriving is what makes the hand over feel decided. An exit on an ease out looks reluctant to go. " +
      SOURCE,
  },
  {
    rule: "The outline lands first and the fill wipes in over it with a soft edge, leaving the outline at a fifth.",
    why:
      "The faint double is where the texture comes from. With the outline gone completely the word goes flat. " +
      SOURCE,
  },
  {
    rule: "The first ring grows from 0.4, overspins 160 degrees and brakes, while a comet laps it about eight times faster.",
    why:
      "The brake and the gap in speed between ring and comet are what say fast. A ring that starts above 0.7 never looks like it grew. " +
      SOURCE,
  },
  {
    rule: "The three rings draw on 6 frames apart, then close in by about 30 px and four rivets pop where they cross.",
    why:
      "The delay is what makes them link one by one; drawn together they look like three loose circles. The close in is the word tight made visible. " +
      SOURCE,
  },
  {
    rule: "Only the last word gets the chrome, the sweep and the settle to clean colour with one bloom.",
    why:
      "It is the conclusion and can only be treated once. Give all three the shine and none of them lands. " +
      SOURCE,
  },
  {
    rule: "The words sit above the face, with the rings shrunk to fit between the top of the frame and the forehead.",
    why: "Changed for a vertical talking head: the recipe fills a wide frame with rings over twice the size, which on a phone would cover the face. The word stays the hero, so it is relatively larger than in the recipe.",
  },
  {
    rule: "A soft dark pool and a faint glow in the ring colour sit behind the words, and fade out before the face.",
    why: "Changed for video: the recipe plays on a dark stage with drifting dust, while here hairline rings have to read over any take. The dust, counters and progress bar are left out as furniture.",
  },
  {
    rule: "The geometry takes the ring colour and the warm shine on the last word uses it too.",
    why: "Changed to give the block its own look: the recipe is all white lines with a touch of champagne. One colour for every shape keeps the rings a step behind the words.",
  },
];
