import { textOption } from "../../format/option-builders";

export const hubMapContent = {
  hub: textOption({
    label: "Hub",
    help: "The one thing everything connects to. It is the title on the new side of the card.",
    default: "",
    maxLength: 40,
  }),
  nodes: textOption({
    label: "Apps",
    help: "One per line, up to five, short names. Each becomes a tile with its initials and the name under it.",
    default: "",
    maxLength: 120,
  }),
  oldPage: textOption({
    label: "Old page",
    help: "The title on the page that flips away. Leave it empty for a plain page.",
    default: "",
    maxLength: 40,
  }),
} as const;

export type HubMapContentSpecs = typeof hubMapContent;
