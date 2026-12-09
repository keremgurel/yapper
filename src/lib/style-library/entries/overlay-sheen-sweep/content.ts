import { textOption } from "../../format/option-builders";

export const sheenSweepContent = {
  line: textOption({
    label: "Claim",
    help: "The one claim you want to land, like Free on every Pro plan. Up to about five words fits on one line; longer claims take two.",
    default: "",
    maxLength: 40,
  }),
  chip: textOption({
    label: "Chip word",
    help: "One word or two from the claim that sit in their own accent chip, like Pro. Leave it empty for none.",
    default: "",
    maxLength: 16,
  }),
} as const;

export type SheenSweepContentSpecs = typeof sheenSweepContent;
