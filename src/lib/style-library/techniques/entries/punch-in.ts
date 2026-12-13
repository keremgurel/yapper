import { defineTechnique } from "../format";

export const punchIn = defineTechnique({
  id: "techniques.punch-in",
  version: 1,
  name: "Punch in on the point",
  summary:
    "A quick cut closer on the words that carry the line, and back out at the next sentence.",
  useWhen:
    "A line has a number, a verdict or a contrast that should land harder.",
  gives: "Emphasis the viewer feels, with no graphic on screen.",
  scope: {
    kind: "moment",
    moment: "claim",
    when: "make the point the video turns on",
    listen: [
      "beats",
      "matters",
      "actually",
      "instead",
      "nothing",
      "never",
      "only",
    ],
  },
  read: [
    "The one to three words the line is stressed on: the figure, the instead of, the verdict.",
    "Where the next sentence starts, which is where the camera goes back.",
  ],
  steps: [
    {
      do: "One editor.video.animateFraming with pivot face and linear easing: scaleMultiplier 1 at the phrase of the stressed words, 1.15 at the same phrase with offset 0.04, 1.15 at the first words of the next sentence, and 1 at those words with offset 0.04.",
      actions: ["editor.video.animateFraming"],
    },
  ],
  rules: [
    {
      rule: "Punch to between 1.12 and 1.2 times, never past 1.25.",
      why: "Past that the take goes soft and the top of the head crops off on a phone.",
    },
    {
      rule: "Jump in 0.04 s with linear easing.",
      why: "A punch-in reads as a cut to a closer camera. A slow zoom is a different effect and pulls attention to the camera.",
    },
    {
      rule: "Pivot on the face.",
      why: "Zooming on the centre of the frame pushes an off-centre face toward the edge.",
    },
    {
      rule: "Go back out where the next sentence starts, never mid-sentence.",
      why: "The way back is a second cut. On a sentence it reads as pacing; mid-sentence it reads as a mistake.",
    },
  ],
  never: [
    "Punch in twice in one sentence.",
    "Punch in on a filler word or on the first word of the video.",
    "Leave the video zoomed in to the end.",
  ],
  plans: 1,
  demo: {
    script:
      "I spend about *90* minutes a week instead of three hours. I throw out almost nothing.",
  },
});
