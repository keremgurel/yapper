import { textOption } from "../../format/option-builders";

export const cardCloudContent = {
  title: textOption({
    label: "Title",
    help: "A short line that rises under the cluster once it has formed, like Everything I shipped this year. Leave it empty for none.",
    default: "",
    maxLength: 40,
  }),
} as const;

export type CardCloudContentSpecs = typeof cardCloudContent;
