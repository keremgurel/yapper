import { numberOption, textOption } from "../../format/option-builders";

export const listRevealContent = {
  items: textOption({
    label: "Items",
    help: "One per line, up to seven. Add a short detail on the right after a vertical bar: Script | 10 min.",
    default: "",
    maxLength: 320,
  }),
  highlight: numberOption({
    label: "Highlighted item",
    help: "Which item gets the light surface and the sweep of light, counting from 1. Use 0 for none.",
    default: 1,
    min: 0,
    max: 7,
  }),
} as const;

export type ListRevealContentSpecs = typeof listRevealContent;
