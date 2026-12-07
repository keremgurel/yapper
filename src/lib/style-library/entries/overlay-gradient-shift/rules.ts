import type { StyleRule } from "../../format/style-definition";

const SHIFT =
  "Technique from the video-shotcraft card gradient-transition (Apache-2.0).";
const SLAM =
  "Technique from the video-shotcraft card aurora-bloom-bg-flip (Apache-2.0).";

export const gradientShiftRules: StyleRule[] = [
  {
    rule: "The background moves through three kinds of gradient in turn: a linear sweep, a radial spot, a turning conic ring.",
    why:
      "A gradient is a set of numbers that can all be eased, so a still frame gets slow, steady life without anything in front moving. " +
      SHIFT,
  },
  {
    rule: "Each stage starts 12 to 14 frames before the last one ends, and the cross-fade only lasts that long.",
    why:
      "With both layers still moving through a short fade the type changes without the picture stopping. A long fade shows two structures fighting. " +
      SHIFT,
  },
  {
    rule: "Colour stops are eased in hue, saturation and lightness separately, with a bright, a middle and a near-black stop.",
    why:
      "Mixing in RGB goes grey halfway. Without a big lightness gap the sweep of the angle cannot be seen, only a flat field changing colour. " +
      SHIFT,
  },
  {
    rule: "The radial spot travels corner to corner while it grows, and its outer ring is always dark.",
    why:
      "A spot that only grows reads as breathing. A dark outer ring is what makes it a spot of light. " +
      SHIFT,
  },
  {
    rule: "The conic ring turns 250 degrees, slower and slower, never a full turn, and is softened and darkened at its edges.",
    why:
      "A full turn ends where it began and feels like a loop. The blur removes the sharp point at the ring's centre. " +
      SHIFT,
  },
  {
    rule: "Gradients are drawn on a 270 by 480 canvas and scaled up four times, with grain on top.",
    why:
      "The upscale softens them for free and blurring a small canvas costs a sixteenth as much. Grain stops banding in the exported video. " +
      SHIFT,
  },
  {
    rule: "Re-laid for a tall frame: the ring turns above and right of the title, the title sits just below the middle, and the darkening runs up from the bottom.",
    why: "The card was built wide with the text on the left. On a phone the eye sits in the middle, so the light goes above the words and the shade under them.",
  },
  {
    rule: "Before the end, soft light rises from below for about 2.7 seconds, then the whole frame is pressed to near black in 0.36 seconds.",
    why:
      "The long rise is what gives the drop its weight. Past about one second the drop turns into a slow fade instead of a beat. " +
      SLAM,
  },
  {
    rule: "At the drop the light is not removed, it is pressed to 40% with a small squash that overshoots, and the white haze goes completely.",
    why:
      "Leaving the colour at full strength on black blows it out. A white haze on a dark field looks like grey fog. " +
      SLAM,
  },
  {
    rule: "Title lines take turns in one spot. Earlier lines blur in word by word with a gradient stage; the line before the drop melts away word by word and is gone as it hits.",
    why:
      "Changing words on the beat of the background makes the type and the motion one idea. " +
      SHIFT,
  },
  {
    rule: "The last line comes in about 0.6 seconds after the drop, blurs into focus word by word and glows in the palette's colour before it settles to the title colour.",
    why:
      "A cross-fade blurs two lines into one. The empty moment lets the viewer take in the dark first, and the settle to white reads as final. " +
      SLAM,
  },
  {
    rule: "It fills the whole frame with its own background and covers the take while it plays.",
    why: "It is a chapter card or a breather between talking parts, not something to read over a face.",
  },
];
