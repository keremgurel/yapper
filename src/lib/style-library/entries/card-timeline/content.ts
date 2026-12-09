import { textOption } from "../../format/option-builders";

export const timelineCardContent = {
  stops: textOption({
    label: "Stops",
    help: "One stop per line, three to five of them, as date | what happened: 2021 | Started posting. Keep dates short, like a year or Jan 2024, and the rest to a few words.",
    default: "",
    maxLength: 220,
  }),
} as const;

export type TimelineContentSpecs = typeof timelineCardContent;
