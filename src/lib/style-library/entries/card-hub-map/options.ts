import {
  colorOption,
  enumOption,
  numberOption,
} from "../../format/option-builders";

export const hubMapOptions = {
  pipes: enumOption({
    label: "Pipes",
    help: "Rainbow runs each pipe from warm at the app to cool at the hub. One colour paints every pipe and glow in the accent.",
    default: "rainbow",
    choices: [
      { value: "rainbow", label: "Rainbow" },
      { value: "accent", label: "One colour" },
    ],
  }),
  accent: colorOption({
    label: "Pipe colour",
    help: "The pipes and the glow on each app once it is connected.",
    default: "#B46BFF",
    showWhen: { option: "pipes", in: ["accent"] },
  }),
  card: colorOption({
    label: "Card colour",
    help: "Both faces of the card that flips. The text turns dark or white to stay readable on it.",
    default: "#FDFDFC",
  }),
  panel: colorOption({
    label: "Panel colour",
    help: "The dark rounded panel everything sits on. Keep it dark so the pipes glow.",
    default: "#0C0A14",
  }),
  centerY: numberOption({
    label: "Height",
    help: "The middle of the panel on the full frame. Below the face by default; about 400 puts it above the face.",
    default: 1440,
    min: 340,
    max: 1580,
    unit: "px",
  }),
} as const;

export type HubMapOptionSpecs = typeof hubMapOptions;
