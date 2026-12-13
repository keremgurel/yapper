import { defineTechnique } from "../format";

export const lCut = defineTechnique({
  id: "techniques.l-cut",
  version: 1,
  name: "Cutaway over the voice",
  summary:
    "Your clip covers the picture while you keep talking: it lands on the word it shows and leaves a beat after the sentence.",
  useWhen:
    "The creator has a clip or screenshot of what they describe and wants it over that line.",
  gives:
    "The L-cut feel of a produced video, where the voice carries the picture across the cut.",
  scope: {
    kind: "moment",
    moment: "product",
    when: "describe what my clip shows",
  },
  read: [
    "The imported clip or picture and what its name or the creator says it shows.",
    "The words that name that thing, and where their sentence ends.",
  ],
  steps: [
    {
      do: "editor.overlays.add with the clip's mediaID, at the phrase that names it with offset -0.2, until the first words of the next sentence with offset 0.3. Keep it under five seconds.",
      actions: ["editor.overlays.add"],
    },
  ],
  rules: [
    {
      rule: "Land the picture 0.2 s before the word.",
      why: "The eye is slower than the ear. A picture that arrives with the word feels late.",
    },
    {
      rule: "Run 0.3 s into the next sentence.",
      why: "The voice moving on before the picture does is what makes it an L-cut, and it hides the cut back to the face.",
    },
    {
      rule: "Under five seconds.",
      why: "A talking-head video lives on the face. Long cutaways turn it into a slideshow.",
    },
  ],
  never: [
    "Use a file that is not in the project's media.",
    "Cover the punchline with a cutaway.",
    "Use the take itself as the cutaway.",
  ],
  plans: 1,
  demo: {
    script:
      "Point your camera at (a barcode, and it fills in the name) for you. Down here is the expiry tab.",
  },
});
