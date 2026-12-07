import { colorOption } from "../../format/option-builders";

export const cursorTourOptions = {
  pointer: colorOption({
    label: "Pointer colour",
    help: "The arrow that walks the page. It keeps a white edge so it shows on any page.",
    default: "#11141B",
  }),
  callout: colorOption({
    label: "Callout colour",
    help: "The label at each stop, the click ripple and the numbered pins left on the page.",
    default: "#FF5B2E",
  }),
  background: colorOption({
    label: "Background colour",
    help: "Fills the screen around the page while the tour plays.",
    default: "#14161C",
  }),
} as const;

export type CursorTourOptionSpecs = typeof cursorTourOptions;
