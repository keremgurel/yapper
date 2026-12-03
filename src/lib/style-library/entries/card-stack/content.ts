import { textOption } from "../../format/option-builders";

export const cardStackContent = {
  cards: textOption({
    label: "Cards",
    help: "One card per line, three to seven of them. Add a short detail after a vertical bar: Notion | where scripts live.",
    default: "",
    maxLength: 280,
  }),
  title: textOption({
    label: "Line above",
    help: "Rises above the fan once the middle card is picked. Leave it empty for none.",
    default: "",
    maxLength: 50,
  }),
} as const;

export type CardStackContentSpecs = typeof cardStackContent;
