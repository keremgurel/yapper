import { defineTechnique } from "../format";

export const soundOnBeats = defineTechnique({
  id: "techniques.sound-on-beats",
  version: 1,
  name: "Sound on the beats",
  summary:
    "A soft pop or whoosh under each thing that comes on screen, so nothing appears in silence.",
  useWhen:
    "The edit has text, labels, blocks or cutaways coming on, and they appear without a sound.",
  gives:
    "On-screen moments that feel finished, the way sound design makes an edit feel produced.",
  scope: { kind: "whole" },
  read: [
    "The start of every text layer, block and overlay in timelineItems.",
    "The sounds in soundLibrary: a pop for text and labels, a whoosh for a cutaway or a full-screen moment.",
  ],
  steps: [
    {
      do: "One editor.audio.addAt per sound, with time anchors at the starts of the items it goes under: one call for the pops, one for the whooshes.",
      actions: ["editor.audio.addAt"],
    },
  ],
  rules: [
    {
      rule: "Soft and short: pop or soft-bubble-pop under text, whoosh or swoosh under a cutaway.",
      why: "Sound under an edit should be felt, not noticed. Risers and impacts are for a reveal the creator asks for.",
    },
    {
      rule: "At most one sound every two seconds.",
      why: "A sound on everything stops meaning anything and tires the ear.",
    },
    {
      rule: "Exactly on the item's start.",
      why: "A sound a few frames off reads as out of sync.",
    },
  ],
  never: [
    "Put a sound on every caption.",
    "Put two sounds on the same moment.",
    "Use a sound that is not in soundLibrary.",
  ],
  plans: 1,
  demo: {
    script:
      "#1 Smaller pot# ^Step one, pick a smaller pot. #2 Water first# ^Step two, water it the day before.",
  },
});
