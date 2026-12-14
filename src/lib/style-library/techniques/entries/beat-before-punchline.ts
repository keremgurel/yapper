import { defineTechnique } from "../format";

export const beatBeforePunchline = defineTechnique({
  id: "techniques.beat-before-punchline",
  version: 1,
  name: "Beat before the punchline",
  summary:
    "Holds half a second of silence before the line the setup builds to, then punches in on it.",
  useWhen:
    "There is a setup and a payoff: a problem and then the turn, or a story and then the lesson.",
  gives:
    "Timing. The short silence makes the viewer lean in for the next line.",
  scope: {
    kind: "moment",
    moment: "cut",
    when: "turn from the problem to what I did about it",
  },
  read: [
    "The punchline: the sentence the setup builds to, often starting with so, but, now or that's when.",
    "The pause in front of it in the transcript, kept (pause start-end) or already cut [pause start-end].",
  ],
  steps: [
    {
      do: "If the pause before the punchline is kept and longer than 0.8 s, cut from its start to its end minus 0.5 s. If it is cut, put its last 0.5 s back with kept true. If there is no pause there, leave the sound alone.",
      actions: ["editor.transcript.setPauseKept"],
    },
    {
      do: "Punch in on the first words of the punchline the way /punch-in does, and back out where the next sentence starts.",
      actions: ["editor.video.animateFraming"],
    },
  ],
  rules: [
    {
      rule: "About half a second of silence.",
      why: "Under 0.3 s is not heard as a beat. Over 0.8 s sounds like the creator forgot the line.",
    },
    {
      rule: "Only silence the take already has.",
      why: "The editor cannot make new silence on the main track, and a recorded pause keeps the real room sound.",
    },
    {
      rule: "One beat per video, or one per story.",
      why: "A beat works because it breaks the rhythm. Put one before every line and there is no rhythm left to break.",
    },
  ],
  never: [
    "Make up a pause where the take has none.",
    "Hold the silence longer than 0.8 s.",
    "Put a beat before a line that is not a payoff.",
  ],
  plans: 1,
  demo: {
    script:
      "By Wednesday I'm ordering takeout anyway. |0.15>0.5| So I *stopped.* Now I cook twice.",
  },
});
