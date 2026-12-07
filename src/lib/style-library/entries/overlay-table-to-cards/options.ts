import { colorOption, numberOption } from "../../format/option-builders";

export const tableToCardsOptions = {
  panelColor: colorOption({
    label: "Panel colour",
    help: "The panel behind the board and the list. Rows are drawn a shade lighter on it.",
    default: "#15171D",
  }),
  cardColor: colorOption({
    label: "Card colour",
    help: "The face of each card once it lands. The text on it turns dark or light to stay readable.",
    default: "#FBF6EE",
  }),
  accent: colorOption({
    label: "Accent colour",
    help: "The ticks, the outline of a ticked row, the strip on top of each card and the count.",
    default: "#FF6A3D",
  }),
  top: numberOption({
    label: "Height",
    help: "The top edge of the panel on the full frame. The default sits just under the chin; move it only if the face sits higher or lower in your shot.",
    default: 1076,
    min: 700,
    max: 1240,
    unit: "px",
  }),
} as const;

export type TableToCardsOptionSpecs = typeof tableToCardsOptions;
