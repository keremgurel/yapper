import { defineTechnique } from "../format";

export const tightenPauses = defineTechnique({
  id: "techniques.tighten-pauses",
  version: 1,
  name: "Tighten pauses",
  summary:
    "Cuts dead air inside sentences and trims long gaps between them down to a breath.",
  useWhen:
    "The take has long silences: thinking pauses mid-sentence, or a second or more between lines.",
  gives:
    "A steady pace without the breathless, jumpy feel of cutting every silence.",
  scope: { kind: "whole" },
  read: [
    "Every kept pause in the transcript, written (pause start-end) in recording seconds.",
    "Whether the word before the pause ends a sentence (. ? !) or the sentence carries on after it.",
  ],
  steps: [
    {
      do: "A pause inside a sentence: cut all of it, with its exact start and end.",
      actions: ["editor.transcript.setPauseKept"],
    },
    {
      do: "A pause after a sentence that is longer than 0.6 s: cut from its start plus 0.3 s to its end, so a 0.3 s breath stays before the next line.",
      actions: ["editor.transcript.setPauseKept"],
    },
    {
      do: "Leave pauses of 0.6 s or less after a sentence alone. One action per pause and at most eight; the longest go first.",
      actions: ["editor.transcript.setPauseKept"],
    },
  ],
  rules: [
    {
      rule: "Keep about 0.3 s after the end of a sentence.",
      why: "Viewers hear that breath as punctuation. With no gap, every sentence runs into the next and the cut becomes audible.",
    },
    {
      rule: "Cut a pause inside a sentence completely.",
      why: "A pause mid-sentence sounds like searching for the word, which is the dead air this is for.",
    },
    {
      rule: "Use the pause times the transcript shows. Only the start of a cut after a sentence moves.",
      why: "Cutting into a word clips its sound, and the transcript's pause times are where no word is.",
    },
    {
      rule: "Leave a pause under a second that the creator holds before a punchline.",
      why: "That silence is timing, not dead air. /beat-before-punchline is the technique for it.",
    },
  ],
  never: [
    "Cut a pause shorter than 0.4 s.",
    "Cut into a word.",
    "Leave less than 0.2 s between two sentences.",
  ],
  plans: 1,
  demo: {
    script:
      "Meal prep Sundays are ruining your week. |1.4>0.3| Hot take, I know. |0.9>0.3| Everyone tells you to |1.1>0| cook five lunches on Sunday.",
  },
});
