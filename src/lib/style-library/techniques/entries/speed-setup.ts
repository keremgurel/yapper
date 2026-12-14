import { defineTechnique } from "../format";

export const speedSetup = defineTechnique({
  id: "techniques.speed-setup",
  version: 1,
  name: "Speed through the setup",
  summary:
    "Plays the background part of a story a little faster so the video reaches the point sooner.",
  useWhen:
    "A story or explanation has a stretch of context before the part people came for.",
  gives:
    "A shorter video without losing a word, and a change of pace that says the important part is next.",
  scope: {
    kind: "moment",
    moment: "story",
    when: "give the background before the point",
    listen: ["used", "started", "before", "back"],
  },
  read: [
    "The setup: the context sentences before the turn or the result.",
    "Where the turn starts, which is where normal speed comes back.",
  ],
  steps: [
    {
      do: "First plan: editor.timeline.split on the clip at the first words of the turn, then editor.timeline.split on the same clip ID at the first words of the setup, so the setup is a clip of its own. Say in message that the next message speeds it up.",
      actions: ["editor.timeline.split"],
    },
    {
      do: "Next plan, once the setup is its own clip in timelineItems: editor.clips.setSpeed on it at 1.2 (between 1.15 and 1.3).",
      actions: ["editor.clips.setSpeed"],
    },
  ],
  rules: [
    {
      rule: "Between 1.15 and 1.3 times.",
      why: "With pitch kept, speech stays natural up to about 1.3. Past that it sounds sped up, which is a different joke.",
    },
    {
      rule: "Never the hook, the punchline or a number.",
      why: "Those are the words the viewer has to catch. Speed is for what they can half hear.",
    },
    {
      rule: "Whole sentences only.",
      why: "A speed change mid-sentence is heard as a jump.",
    },
  ],
  never: [
    "Speed up past 1.35.",
    "Speed up a line with a number, a name or the payoff in it.",
    "Change speed in the middle of a sentence.",
  ],
  plans: 2,
  demo: {
    script:
      "<Five years ago I sold bread out of my car. In May 2019 I took one table to the market.> I sold six.",
    rate: 1.25,
  },
});
