import { defineTechnique } from "../format";

export const loopEnding = defineTechnique({
  id: "techniques.loop-ending",
  version: 1,
  name: "Loop ending",
  summary:
    "Cuts the sign-off so the last line runs straight back into the first when the video replays.",
  useWhen:
    "The video ends with an outro after the last real line: that's it, follow for more, thanks for watching.",
  gives: "Replays that feel seamless, and replays count as watch time.",
  scope: { kind: "whole" },
  read: [
    "The first sentence of the video.",
    "The last line that makes sense said right before that first sentence.",
    "Everything after that line: sign-offs, that's it, follow for more, thanks.",
  ],
  steps: [
    {
      do: "Cut every word after the loop line in one range, and the pause after it.",
      actions: [
        "editor.transcript.setWordRangesKept",
        "editor.transcript.setPauseKept",
      ],
    },
  ],
  rules: [
    {
      rule: "End on a whole line that sets up or answers the opening.",
      why: "On a replay the last words are heard right before the first. When they lead into it, people often watch twice before they notice.",
    },
    {
      rule: "Cut the pause at the very end too.",
      why: "A gap at the end is where the loop breaks.",
    },
    {
      rule: "Keep a call to action that names something specific (comment pantry and I will send it) unless the creator asks to cut it.",
      why: "That line is the reason some videos exist, and a loop is not worth losing it.",
    },
  ],
  never: [
    "Cut into the loop line itself.",
    "Cut anything before the closing lines.",
    "Add words that were never said.",
  ],
  plans: 1,
  demo: {
    script: "Prep less, cook twice. {Okay, that's it, follow for more.}",
    loopInto: "Meal prep Sundays are ruining your week.",
  },
});
