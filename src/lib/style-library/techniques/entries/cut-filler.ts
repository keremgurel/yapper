import { defineTechnique } from "../format";

export const cutFiller = defineTechnique({
  id: "techniques.cut-filler",
  version: 1,
  name: "Cut the ums",
  summary:
    "Takes out ums, doubled words and dropped starts, and keeps every word that means something.",
  useWhen:
    "The take is unscripted and filler sounds or false starts slow it down.",
  gives:
    "Tighter delivery that still sounds like the creator, with nothing they meant to say missing.",
  scope: { kind: "whole" },
  read: [
    "um, uh, er, erm and hmm said as words of their own.",
    "A word said twice in a row by accident, like the the.",
    "A sentence started, dropped after one to four words and started again (I went to, I drove to the shop).",
    "like, you know, I mean and basically, only where they carry no meaning.",
  ],
  steps: [
    {
      do: "Collect every filler range by its word numbers in the transcript and cut them all in one action.",
      actions: ["editor.transcript.setWordRangesKept"],
    },
  ],
  rules: [
    {
      rule: "Cut like only when it is filler. The chicken tastes like the container keeps it.",
      why: "Like is often a comparison or a verb, and cutting it then changes the sentence.",
    },
    {
      rule: "Leave a word repeated on purpose, such as very, very or never, ever.",
      why: "Repetition for emphasis was the one pattern the cut test set got wrong. It looks like a retake to a model and like a choice to a person.",
    },
    {
      rule: "From an accidental doubled word, keep the second.",
      why: "The first one is the stumble and the second is the recovery, said more cleanly.",
    },
    {
      rule: "Leave the pauses a cut opens up for /tighten-pauses.",
      why: "Pauses have their own rules about breaths, and one technique does one job.",
    },
  ],
  never: [
    "Cut a word that changes what the sentence means.",
    "Cut half of a phrase such as you know what I mean.",
    "Cut a repetition said for emphasis.",
  ],
  plans: 1,
  demo: {
    script:
      "{Um,} so I did that for eight months. By Wednesday {uh,} the rice is dry, the chicken tastes like the container, and {I'm} I'm ordering takeout anyway.",
  },
});
