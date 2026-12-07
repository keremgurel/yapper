import { textOption } from "../../format/option-builders";

export const tableToCardsContent = {
  rows: textOption({
    label: "Rows",
    help: "One row per line, three to five of them. Add a short tag after a vertical bar, like a day: Film the hook | Tue.",
    default: "",
    maxLength: 240,
  }),
  boardTitle: textOption({
    label: "Board title",
    help: "Over the board the cards land on. Leave it empty for none.",
    default: "",
    maxLength: 32,
  }),
  listTitle: textOption({
    label: "List title",
    help: "The small label over the checklist. Leave it empty for none.",
    default: "",
    maxLength: 32,
  }),
  countLabel: textOption({
    label: "Count label",
    help: "Follows the number of landed cards beside the board title, like 4 planned. Leave it empty to hide the count.",
    default: "",
    maxLength: 20,
  }),
} as const;

export type TableToCardsContentSpecs = typeof tableToCardsContent;
