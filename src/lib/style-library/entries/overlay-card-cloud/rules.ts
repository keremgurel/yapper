import type { StyleRule } from "../../format/style-definition";

const SOURCE = "Taken from 32 to 34 s of the Bolt launch video.";

export const cardCloudRules: StyleRule[] = [
  {
    rule: "Twenty-six small app cards drift toward the camera from deep in the frame; fourteen of them fly past it and twelve gather into a tidy three by four cluster.",
    why:
      SOURCE +
      " The ones flying past sell the speed and the depth; the cluster is the readable rest the scene ends on.",
  },
  {
    rule: "Cards are drawn mini interfaces: bar and line charts, lists, rings, calendars, settings switches, figures and soft drawn landscapes, never screenshots or real photos.",
    why: "They have to read as everything you can build at a glance without anyone's real data or pictures on screen.",
  },
  {
    rule: "Depth is projected by hand (scale = 1150 / (1150 - z)) and a card is dropped once it reaches the lens.",
    why: "With CSS preserve-3d a card behind the camera is drawn mirrored and huge for a frame.",
  },
  {
    rule: "Cards are soft when very far or very near the lens and sharp in between, with fog far off and a quick fade as they pass the camera.",
    why: "Depth of field is what makes a cloud of flat cards read as space instead of a collage.",
  },
  {
    rule: "The gather is staggered 35 ms per card on an ease-in-out, and the horizon sinks 340 px as if the camera tilts up to the cluster.",
    why: "All twelve moving on one beat looks like a layout snapping. The tilt gives the title room above the planet.",
  },
  {
    rule: "One accent colour for the horizon rim, its glow and every chart; cards share one light face.",
    why: "With many small cards, any more colour turns into confetti.",
  },
  {
    rule: "Different from the space tour, where the camera flies between a few large cards with words on them, and from the explode view, which takes one phone apart.",
    why: "This one is about quantity: many small things becoming one body of work.",
  },
];
