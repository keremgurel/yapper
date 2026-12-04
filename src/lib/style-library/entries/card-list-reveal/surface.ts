import { rgba } from "../../shared/rgba";

const luminance = (hex: string): number => {
  const c = (i: number) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16) / 255;
  return 0.2126 * c(0) + 0.7152 * c(1) + 0.0722 * c(2);
};

/** Shift a hex colour toward black by `amount` (0..1). */
const darken = (hex: string, amount: number): string => {
  const c = (i: number) =>
    Math.round(parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16) * (1 - amount))
      .toString(16)
      .padStart(2, "0");
  return `#${c(0)}${c(1)}${c(2)}`;
};

export interface RowColors {
  background: string;
  shadow: string;
  ink: string;
  muted: string;
  chip: string;
}

/**
 * A row's paint from one surface colour: a slight top-to-bottom fall, a
 * hairline and inner highlight, and ink that stays readable on it. Light
 * surfaces get dark ink and a soft glow, as the recipe's porcelain row does.
 */
export function rowColors(surface: string, highlighted: boolean): RowColors {
  const light = luminance(surface) > 0.5;
  const ink = light ? "#0F0F11" : "#F4F4F2";
  const background = `linear-gradient(180deg, ${surface} 0%, ${darken(surface, light ? 0.06 : 0.22)} 100%)`;
  const lift = light
    ? `inset 0 1px 0 #ffffff, 0 18px 40px -14px rgba(0,0,0,0.75)`
    : `inset 0 0 0 1px ${rgba("#ffffff", 0.07)}, inset 0 1px 0 ${rgba("#ffffff", 0.06)}, 0 14px 30px -14px rgba(0,0,0,0.8)`;
  return {
    background,
    shadow: highlighted
      ? `${lift}, 0 0 60px -10px ${rgba(surface, 0.35)}`
      : lift,
    ink,
    muted: light ? "rgba(0,0,0,0.5)" : "rgba(244,244,242,0.6)",
    chip: light ? rgba("#000000", 0.06) : rgba("#ffffff", 0.06),
  };
}
