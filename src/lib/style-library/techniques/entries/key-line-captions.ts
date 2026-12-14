import { defineTechnique } from "../format";

export const keyLineCaptions = defineTechnique({
  id: "techniques.key-line-captions",
  version: 1,
  name: "Colour the key line",
  summary:
    "Turns the caption cards that hold the key numbers or words to one accent colour.",
  useWhen:
    "Captions are on and a few lines carry the numbers or claims the video is about.",
  gives: "The eye goes to the line that matters, even with the sound off.",
  scope: { kind: "whole" },
  read: [
    "The caption cards in timelineItems and their text.",
    "The cards that hold a number, a result or the verdict, at most one card in five.",
  ],
  steps: [
    {
      do: "One editor.captions.setStyle with applyToAll false, captionIDs of those cards, and color set to the accent: #FFD43B unless the creator names a colour.",
      actions: ["editor.captions.setStyle"],
    },
  ],
  rules: [
    {
      rule: "One accent colour.",
      why: "Two highlight colours make the viewer wonder what the difference means.",
    },
    {
      rule: "At most one card in five.",
      why: "Highlight everything and nothing stands out.",
    },
    {
      rule: "The whole card changes colour.",
      why: "The editor styles a caption card, not single words in it, so the card with the number is the unit.",
    },
  ],
  never: [
    "Colour every card.",
    "Change the caption font or size.",
    "Colour a card with no number, result or claim in it.",
  ],
  plans: 1,
  demo: {
    script:
      "That's !$5.25! a cup on average. Most were before ten. Then I bought a !$40! grinder.",
  },
});
