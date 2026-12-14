import { defineTechnique } from "../format";

export const openOnPayoff = defineTechnique({
  id: "techniques.open-on-payoff",
  version: 1,
  name: "Open on the payoff",
  summary:
    "Moves the strongest line to the very start, then lets the video tell how it got there.",
  useWhen:
    "The best line, a result or a surprising verdict, sits in the middle or at the end of the take.",
  gives:
    "A cold open. The viewer hears the payoff first and stays to find out why.",
  scope: {
    kind: "moment",
    moment: "change",
    when: "say the result the video builds to",
  },
  read: [
    "The one sentence with the result, the number or the verdict the rest of the take earns.",
    "Its first words, the first words of the sentence after it, and the clip in timelineItems that holds it.",
  ],
  steps: [
    {
      do: "First plan: editor.timeline.split on that clip at the first words of the sentence after the payoff, then editor.timeline.split on the same clip ID at the payoff's first words. The original ID keeps the part before each split, so the payoff becomes a clip of its own. Say in message that the next message moves it to the front.",
      actions: ["editor.timeline.split"],
    },
    {
      do: "Next plan, once the payoff is its own clip in timelineItems: editor.clips.reorder with that clip at insertionIndex 0.",
      actions: ["editor.clips.reorder"],
    },
  ],
  rules: [
    {
      rule: "Move one sentence, never a paragraph.",
      why: "A cold open is a tease. Give away the whole result and there is no reason to keep watching.",
    },
    {
      rule: "Split at the end first, then at the start, both on the clip the plan already knows.",
      why: "A split keeps the original ID on the part before it, so the second split can still name that clip.",
    },
    {
      rule: "Pick a line that makes sense with nothing before it.",
      why: "Heard first, it has no context. That's why it worked means nothing at the start of a video.",
    },
  ],
  never: [
    "Move a line that needs the line before it to make sense.",
    "Move more than one sentence.",
    "Reorder before the payoff is a clip of its own.",
  ],
  plans: 2,
  demo: {
    script:
      "I did that for eight months. So I stopped. [I spend about 90 minutes a week in the kitchen now.]",
  },
});
