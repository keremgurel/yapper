import { defineTechnique } from "../format";

export const patternInterrupt = defineTechnique({
  id: "techniques.pattern-interrupt",
  version: 1,
  name: "Reframe every few seconds",
  summary:
    "Switches between a close and a wide frame at sentence starts through a long talking stretch.",
  useWhen:
    "There are ten seconds or more with no cut, overlay or text, only the creator talking.",
  gives:
    "Something changes on screen every few seconds, so a one-camera video does not feel static.",
  scope: { kind: "whole" },
  read: [
    "The longest run of sentences with nothing else on screen (timelineItems lists overlays, text and blocks).",
    "Sentence starts in that run, three to six seconds apart.",
  ],
  steps: [
    {
      do: "One editor.video.animateFraming over that stretch with pivot face and linear easing. At each chosen sentence start put two keys 0.04 s apart that jump between 1 and 1.12, taking turns, and end the stretch on 1.",
      actions: ["editor.video.animateFraming"],
    },
  ],
  rules: [
    {
      rule: "Change every three to six seconds.",
      why: "Faster feels like a music video and fights the words. Slower lets the frame go stale again.",
    },
    {
      rule: "Use two framings only, 1 and about 1.12.",
      why: "Two framings read as two cameras. More sizes read as random zooming.",
    },
    {
      rule: "Change where a sentence starts.",
      why: "A cut on a new thought feels motivated. A cut mid-phrase feels like a glitch.",
    },
    {
      rule: "End the stretch on the original framing.",
      why: "Whatever comes after it was framed at 1.",
    },
  ],
  never: [
    "Reframe under an overlay, a text hook or a block already on screen.",
    "Use more than 32 keys.",
    "Zoom past 1.25.",
  ],
  plans: 1,
  demo: {
    script:
      "Tap the plus in the corner. Point your camera at a barcode. It fills in the name for you. Down here is the expiry tab.",
    reframe: true,
  },
});
