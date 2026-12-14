import { defineTechnique } from "../format";

export const startMidThought = defineTechnique({
  id: "techniques.start-mid-thought",
  version: 1,
  name: "Start mid-thought",
  summary:
    "Cuts the hello and the run-up so the video opens on the first real line.",
  useWhen:
    "The take opens with a greeting, a name, or a line about what the video will cover before the point itself.",
  gives:
    "The first second already says something, and that second is when most viewers decide to stay or swipe.",
  scope: { kind: "moment", moment: "opening", when: "open the video" },
  read: [
    "The first sentence that makes a claim, names the topic with something at stake, or starts the story.",
    "Everything said before it: hello, the creator's name, so, okay, today I want to talk about, a false start.",
  ],
  steps: [
    {
      do: "Find the first word of the first real line. Cut every word before it with one range, and cut the pause in front of it if there is one.",
      actions: [
        "editor.transcript.setWordRangesKept",
        "editor.transcript.setPauseKept",
      ],
    },
  ],
  rules: [
    {
      rule: "Start on the first word of a whole sentence, never partway into one.",
      why: "A clipped first word sounds like a broken file, not a confident open.",
    },
    {
      rule: "A line that names the topic stays when it is also the hook (Meal prep Sundays are ruining your week). A line that only announces it goes (today I want to talk about meal prep).",
      why: "Announcing the topic spends the opening on a promise. The hook is the topic said with tension.",
    },
    {
      rule: "Cut the run-up in one range and leave the rest of the take alone.",
      why: "This is about the open. Ums and pauses later on are /cut-filler and /tighten-pauses, which the creator picks on their own.",
    },
  ],
  never: [
    "Cut into the first real sentence.",
    "Cut a hook line because it sounds like a greeting.",
    "Change anything after the first real line.",
  ],
  plans: 1,
  demo: {
    script:
      "{Hey everyone, okay so today I want to talk about meal prep.} Meal prep Sundays are ruining your week. Hot take, I know.",
  },
});
