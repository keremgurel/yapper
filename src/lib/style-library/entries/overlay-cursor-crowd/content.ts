import { textOption } from "../../format/option-builders";

export const cursorCrowdContent = {
  names: textOption({
    label: "Names",
    help: "Up to five names, one per line. The last one types the line on the card. Leave it empty for five stand-in names.",
    default: "",
    maxLength: 80,
  }),
  cameo: textOption({
    label: "Typed line",
    help: "The short line one cursor types onto the card while the others watch. Up to about forty letters.",
    default: "",
    maxLength: 40,
  }),
  spot: textOption({
    label: "Gather spot",
    help: "Where the card sits and the cursors gather, as percent across and down: 50 72 is under the chin. Keep it off the face.",
    default: "50 72",
    maxLength: 12,
  }),
} as const;

export type CursorCrowdContentSpecs = typeof cursorCrowdContent;
