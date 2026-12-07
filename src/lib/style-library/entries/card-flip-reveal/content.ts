import { textOption } from "../../format/option-builders";

export const flipRevealContent = {
  cards: textOption({
    label: "Cards",
    help: "One card per line, two to four of them, as label | result: Shorter hooks | 2.4x. The label shows first, the result after the flip.",
    default: "",
    maxLength: 200,
  }),
} as const;

export type FlipRevealContentSpecs = typeof flipRevealContent;
