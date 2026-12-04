import { mediaOption, textOption } from "../../format/option-builders";

export const beforeAfterContent = {
  before: mediaOption({
    label: "Before",
    help: "The plain version: the old thumbnail, the room before, the raw cut. Leave it empty to show a dull, soft copy of the after picture.",
    accepts: ["image", "video"],
  }),
  after: mediaOption({
    label: "After",
    help: "The finished version, framed the same way as the before so only the change shows.",
    accepts: ["image", "video"],
  }),
  beforeLabel: textOption({
    label: "Before label",
    default: "Before",
    maxLength: 20,
  }),
  afterLabel: textOption({
    label: "After label",
    default: "After",
    maxLength: 20,
  }),
} as const;

export type BeforeAfterContentSpecs = typeof beforeAfterContent;
