import { defineTechnique } from "../format";

export const chapterBeats = defineTechnique({
  id: "techniques.chapter-beats",
  version: 1,
  name: "Chapter beats",
  summary: "A numbered label comes on as each point of a list starts.",
  useWhen: "The take walks through steps, tips or reasons in order.",
  gives:
    "Viewers can see where they are in the list, and they stay for the next number.",
  scope: {
    kind: "moment",
    moment: "list",
    when: "go through my points",
    listen: ["step", "first", "second", "third", "tip", "reason"],
  },
  read: [
    "The first words of each point: step one, first, number two, the next one.",
    "Where the next point starts, or where the list ends, which is where each label ends.",
  ],
  steps: [
    {
      do: "One editor.text.add per point, at the phrase that starts it: the number and two to four words of the point (1  Smaller pot), lasting until the next point starts, with the same style and position for every label, near the top (y about 0.14).",
      actions: ["editor.text.add"],
    },
  ],
  rules: [
    {
      rule: "The number and a few words, never the whole sentence.",
      why: "The label is a signpost. The captions already carry the sentence.",
    },
    {
      rule: "Every label the same size, place and style.",
      why: "The sameness is what makes it read as a list the viewer can follow.",
    },
    {
      rule: "Each label ends where the next point begins.",
      why: "Two labels on screen at once make the count unreadable.",
    },
    {
      rule: "Seven points at most.",
      why: "A plan holds eight actions, and lists longer than seven lose people anyway.",
    },
  ],
  never: [
    "Label the intro or the outro.",
    "Let two labels overlap.",
    "Make up a point the take does not have.",
  ],
  plans: 1,
  demo: {
    script:
      "#1 Smaller pot# Step one, pick a pot only two inches wider. #2 Water first# Step two, water the plant the day before.",
  },
});
