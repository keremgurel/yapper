import { colorOption, numberOption } from "../../format/option-builders";

export const chipSelectOptions = {
  chipColor: colorOption({
    label: "Chip colour",
    help: "The surface of every chip before the pick. Text on it turns dark on light colours and white on dark ones.",
    default: "#FFFFFF",
  }),
  pickedColor: colorOption({
    label: "Picked colour",
    help: "The colour the picked chip turns when it is pressed, also used for the note under the result.",
    default: "#0B1020",
  }),
  accent: colorOption({
    label: "Glow colour",
    help: "The faint light under the picked chip.",
    default: "#2F5BFF",
  }),
  textColor: colorOption({
    label: "Text colour",
    help: "The question above the chips and the result that rises at the end, drawn over the take.",
    default: "#FFFFFF",
  }),
  top: numberOption({
    label: "Height",
    help: "The top of the block on the full frame. The default sits in the upper third, above the face. Around 1150 puts it on the chest.",
    default: 150,
    min: 80,
    max: 1300,
    unit: "px",
  }),
} as const;

export type ChipSelectOptionSpecs = typeof chipSelectOptions;
