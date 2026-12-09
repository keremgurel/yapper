import { textOption } from "../../format/option-builders";

export const faceCarouselContent = {
  people: textOption({
    label: "People",
    help: "Two to five people, one per line, as Name | what they said. Keep each quote to one short sentence. The avatar shows their initials.",
    default: "",
    maxLength: 400,
  }),
} as const;

export type FaceCarouselContentSpecs = typeof faceCarouselContent;
