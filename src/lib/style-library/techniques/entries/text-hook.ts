import { defineTechnique } from "../format";

export const textHook = defineTechnique({
  id: "techniques.text-hook",
  version: 1,
  name: "Text hook on the first line",
  summary:
    "A short line of text over the opening that adds to what is said instead of repeating it.",
  useWhen:
    "Almost every video. The first line is heard; the text hook reaches people watching on mute.",
  gives: "Two hooks in the first second, one heard and one read.",
  scope: { kind: "moment", moment: "opening", when: "say my opening line" },
  read: [
    "The first spoken sentence.",
    "The tension, result or number in the rest of the take that the first sentence does not say out loud.",
  ],
  steps: [
    {
      do: "editor.text.add with asHook true and the hook, lasting about as long as the first sentence (two to four seconds).",
      actions: ["editor.text.add"],
    },
  ],
  rules: [
    {
      rule: "Add to the spoken line, never transcribe it.",
      why: "The six creator reels this library learned from all pair a spoken hook with a different text hook. Repeating the line wastes the second channel.",
    },
    {
      rule: "Three to eight words, under 40 characters.",
      why: "It has to be read in the time the first line takes to say.",
    },
    {
      rule: "Use a claim or a number the take itself has.",
      why: "A hook the video never pays off is clickbait, and people leave when the payoff does not come.",
    },
    {
      rule: "Sentence case, no hashtags, no emoji.",
      why: "It should read like the creator talking, not like an ad.",
    },
  ],
  never: [
    "Repeat the first sentence word for word.",
    "Promise something the take never says.",
    "Keep it on screen past the first sentence.",
  ],
  plans: 1,
  demo: {
    script: "Meal prep Sundays are ruining your week. Hot take, I know.",
    hook: "I quit meal prep after 8 months",
  },
});
