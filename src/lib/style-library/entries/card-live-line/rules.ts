import type { StyleRule } from "../../format/style-definition";

const STREAM =
  "Technique from the video-shotcraft card chart-live-moves, variant oscilloscope-stream (Apache-2.0).";
const RESCALE =
  "Technique from the video-shotcraft card chart-live-moves, variant axis-rescale-shock (Apache-2.0).";

export const liveLineRules: StyleRule[] = [
  {
    rule: "The write head is pinned at 86% of the plot width and the history flows left at a constant 8 recipe pixels a frame.",
    why:
      "A sliding window at an even speed reads as a machine recording, so live never has to be said. The speed is kept as a share of the width so the narrower plot flows the same. " +
      STREAM,
  },
  {
    rule: "One spike, written from frame 46: a sharp pulse 2.2 times the normal swing with a small bump before it and an aftershock after, drawn in the spike colour, with a tag that pops out once the head has passed its top.",
    why: "From the card, which allows the event once only because a repeated spike reads as cheap. The tag sits left of the top instead of right so it stays inside a card on a 1080 wide frame.",
  },
  {
    rule: "The readout samples the line every 3 frames and holds, and swells 8% and warms to the spike colour while the spike passes.",
    why: "From the card. Held readings feel like a real meter; a number that updates every frame reads as a counter.",
  },
  {
    rule: "The flow brakes over 14 frames on an out-cubic whose first speed matches the flow, then the glow on the head goes out and Live turns to Final.",
    why: "From the card. Matching the speed means the stop has no jolt.",
  },
  {
    rule: "When the final value is higher than the axis, the line breaks out above the plot, the card shakes 6 px, the axis top lights up, and after a beat the axis rescales in 14 frames while the old numbers ride down and fade.",
    why:
      "Growth that does not fit the chart is the point of a number that took off. The shake is the recipe's 10 px scaled to a 960 px card. " +
      RESCALE,
  },
  {
    rule: "The final value lands with a ring and a solid tag in the line colour, and the readout locks to the value exactly as the creator wrote it.",
    why: "From the rescale card's true value tag. The series is only a shape scaled so its last point is the final value, so the line stops where the words say.",
  },
  {
    rule: "After the landing only a slow 1.8% push moves, with at least 36 frames of stillness before the end.",
    why: "Both cards hold still at least 36 frames because a chart that keeps drifting reads as unfinished. The push is gentle because it moves the whole card over the speaker.",
  },
  {
    rule: "One dark glass card on the chest by default, the face clear, with the wobble smaller next to the spike than in the source.",
    why: "The source fills a wide screen with the scope. Over a talking head the chart is a card a phone can read, and a smaller wobble keeps the creator's trend readable under the live jitter.",
  },
];
