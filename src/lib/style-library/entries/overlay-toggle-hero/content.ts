import { numberOption, textOption } from "../../format/option-builders";

export const toggleHeroContent = {
  segments: textOption({
    label: "Options",
    help: "One option per line, two or three of them. A short word each reads best: Monthly, Yearly.",
    default: "",
    maxLength: 60,
  }),
  endsOn: numberOption({
    label: "Ends on",
    help: "Which option the thumb lands on, counting from 1. With three options it steps through the middle one on the way.",
    default: 2,
    min: 1,
    max: 3,
  }),
} as const;

export type ToggleHeroContentSpecs = typeof toggleHeroContent;
