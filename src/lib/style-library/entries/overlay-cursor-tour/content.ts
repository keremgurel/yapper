import { mediaOption, textOption } from "../../format/option-builders";

export const cursorTourContent = {
  page: mediaOption({
    label: "Page",
    help: "A screenshot of your app or web page, best a tall phone-sized one. Leave it empty to tour a drawn sample page.",
    accepts: ["image"],
  }),
  callouts: textOption({
    label: "Stops",
    help: "One short label per line, up to four, shown at each stop in turn. To aim a stop at a spot on your page, add where it is in percent across and down after a bar: Turn on captions | 85 58.",
    default: "",
    maxLength: 200,
  }),
} as const;

export type CursorTourContentSpecs = typeof cursorTourContent;
