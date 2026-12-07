import { textOption } from "../../format/option-builders";

export const spaceTourContent = {
  cards: textOption({
    label: "Cards",
    help: "One card per line, three to five of them, in the order the camera visits them. Add a short detail after a vertical bar: Write it out loud | one page, read aloud twice.",
    default: "",
    maxLength: 320,
  }),
  title: textOption({
    label: "Closing line",
    help: "Rises under the cards once the camera pulls back to show them all. Leave it empty for none.",
    default: "",
    maxLength: 60,
  }),
} as const;

export type SpaceTourContentSpecs = typeof spaceTourContent;
