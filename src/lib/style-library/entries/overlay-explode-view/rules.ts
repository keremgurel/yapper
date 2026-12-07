import type { StyleRule } from "../../format/style-definition";

const SOURCE =
  "Technique from the video-shotcraft card space-camera-moves, exploded view (Apache-2.0).";

export const explodeViewRules: StyleRule[] = [
  {
    rule: "The phone lies flat on a table seen from three quarters (tilted back 54 degrees, turned 34), and the layers rise along the screen's normal.",
    why:
      "Seen from the front with a small tilt, rising layers read as the page floating. Lying flat, they read as a part taken apart. " +
      SOURCE,
  },
  {
    rule: "Layers rise one after another, 5 frames apart, each on a spring with one visible overshoot (damping 15, stiffness 120). Layers nearer the top of the phone rise higher.",
    why: "With every layer at the same height the whole screen just floats up. A lower layer rising higher than the one behind it would hide it. Kept from the card.",
  },
  {
    rule: "The phone presses down 6 px just before the burst.",
    why: "The wind-up makes the burst look pushed, not faded in. The card presses only the layers; here the whole phone sinks, because layers pressed into a flat screen just vanish.",
  },
  {
    rule: "While apart the camera backs off, the phone slides left, and it orbits 10 degrees as the tilt eases 4.",
    why: "The orbit is what shows the gaps between layers. The card backs off to fit the tall stack; the slide left is new for the tall frame, where the labels only fit in a column on the right.",
  },
  {
    rule: "Each label hangs off its layer's outer edge by a guide that draws in 8 frames, then rises in 12, 6 frames after the one before. Title 44 px, note 30 px.",
    why: "A guide from the middle of a layer would cross the others. Labels under 32 px do not read on a phone. The card staggers from the bottom layer; here the first label is the top layer so the column reads in order.",
  },
  {
    rule: "Labels leave first, then the layers drop back in reverse, 3 frames apart, accelerating in.",
    why: "Labels left hanging while their layers fall look stranded. Kept from the card.",
  },
  {
    rule: "The landing has a thud: the phone sinks 8 px and rebounds, its table shadow tightens, then one sweep of light crosses the screen.",
    why: "Without a landing the snap back reads as a soft fade. A screen shake would be louder than the moment needs. Kept from the card.",
  },
  {
    rule: "Each layer leaves a dashed slot on the screen and casts a shadow that slides, spreads and fades as it rises.",
    why: "Without the slot and the shadow the depth between layers is lost. Kept from the card.",
  },
  {
    rule: "It covers the take with its own background, and the app is drawn, not filmed.",
    why: "This is a full-screen cutaway, not an overlay. A drawn stand-in app works with no media and gets its colour from the accent.",
  },
  {
    rule: "Four layers at most, a phone instead of a desktop page.",
    why: "The card explodes a five-part wide dashboard. A tall frame fits a phone, and four labels fit the column beside it.",
  },
];
