import { defineTechnique } from "../format";

export const bestTake = defineTechnique({
  id: "techniques.best-take",
  version: 1,
  name: "Keep the best take",
  summary:
    "When a line was said more than once, keeps the one clean take and cuts the others.",
  useWhen:
    "The creator restarted a line after a stumble, a sorry, or a let me say that again.",
  gives:
    "One clean version of every line, without hunting for retakes by hand.",
  scope: { kind: "whole" },
  read: [
    "Two or more runs of the same words close together, usually around sorry, wait, let me redo that, or a stumble.",
    "Which run is complete: it reaches the end of its sentence without breaking off.",
  ],
  steps: [
    {
      do: "For each repeated line, keep the last run that is complete. Cut the other runs, with the sorry or again words between them, all in one action.",
      actions: ["editor.transcript.setWordRangesKept"],
    },
  ],
  rules: [
    {
      rule: "Keep the last complete run, not simply the last run.",
      why: "Creators often break off the final attempt once they know the one before was good. The last words said are not always the best take.",
    },
    {
      rule: "Cut the apology and the restart words with the bad run.",
      why: "Sorry and let me do that again are notes to the editor, not part of the video.",
    },
    {
      rule: "When two runs are both complete and worded differently, keep the later one.",
      why: "The second is what the creator chose to say after hearing the first.",
    },
    {
      rule: "A line said twice in a row for emphasis is not a retake.",
      why: "Deliberate repetition was the single failure in the cut test set. It has no apology, no stumble and no break before it.",
    },
  ],
  never: [
    "Keep two takes of the same line.",
    "Cut the only complete take.",
    "Cut a repetition said for emphasis.",
  ],
  plans: 1,
  demo: {
    script:
      "{Step two, water it the, sorry.} Step two, water the plant the day before, so the root ball slides out in one piece.",
  },
});
