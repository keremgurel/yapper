import { colorOption, numberOption } from "../../format/option-builders";

export const tapeDialOptions = {
  accent: colorOption({
    label: "Pointer colour",
    help: "The fixed needle in the middle of the tape and its glow once the value lands. The one accent of the look.",
    default: "#FF7A2F",
  }),
  tapeColor: colorOption({
    label: "Tape colour",
    help: "The frosted bar the ruler is printed on. Ticks and numbers turn dark on a light tape and white on a dark one.",
    default: "#F5F6F8",
  }),
  textColor: colorOption({
    label: "Text colour",
    help: "The big value above the tape and the label under it.",
    default: "#FFFFFF",
  }),
  centerY: numberOption({
    label: "Height",
    help: "The middle of the tape on the full frame. The value sits about 260 px above it and the label under it. Around 1420 sits on the chest.",
    default: 1420,
    min: 420,
    max: 1620,
    unit: "px",
  }),
} as const;

export type TapeDialOptionSpecs = typeof tapeDialOptions;
