import {
  booleanOption,
  colorOption,
  numberOption,
} from "../../format/option-builders";

export const promptSendOptions = {
  accent: colorOption({
    label: "Accent colour",
    help: "The glow around the box, the send button, the caret and the burst when it is clicked.",
    default: "#3D7BFF",
  }),
  boxColor: colorOption({
    label: "Box colour",
    help: "The frosted glass of the prompt box. Keep it light; the prompt is typed in dark ink.",
    default: "#FFFFFF",
  }),
  centerY: numberOption({
    label: "Height",
    help: "The middle of the box on the full frame. Around 420 sits above the head, around 1320 on the chest.",
    default: 1320,
    min: 300,
    max: 1600,
    unit: "px",
  }),
  push: booleanOption({
    label: "Camera push",
    help: "After the prompt is typed, the camera pushes in on the send button for the click, then pulls back. Off keeps the box still.",
    default: true,
  }),
} as const;

export type PromptSendOptionSpecs = typeof promptSendOptions;
