import { mediaOption, textOption } from "../../format/option-builders";

export const lineCarryContent = {
  label: textOption({
    label: "Step",
    help: "What the bar is doing, one or two words: Editing, Rendering, Uploading.",
    default: "",
    maxLength: 24,
  }),
  media: mediaOption({
    label: "Result",
    help: "The picture or clip that appears inside the frame the line draws. It also shows small on the card.",
    accepts: ["image", "video"],
  }),
  title: textOption({
    label: "Title",
    help: "Rises beside the frame, sitting on the line. A word or three: Posted, Live now.",
    default: "",
    maxLength: 32,
  }),
} as const;

export type LineCarryContentSpecs = typeof lineCarryContent;
