/** The recipe's rainbow, from the app end of a pipe to the hub end. */
export const RAINBOW = ["#FFE14D", "#FF8A5A", "#FF5AD0", "#B46BFF", "#5AD0FF"];

/** The colour an app glows in once connected: the pipe's colour at the app end. */
export const nodeTint = (pipes: string, accent: string): string =>
  pipes === "accent" ? accent : RAINBOW[0];

const luminance = (hex: string): number => {
  const c = (i: number) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16) / 255;
  return 0.2126 * c(0) + 0.7152 * c(1) + 0.0722 * c(2);
};

/** Text colours that stay readable on the card, dark on a light card and white on a dark one. */
export function cardInk(card: string) {
  const light = luminance(card) > 0.55;
  return light
    ? { text: "#1D1E25", muted: "#5F616B", faint: "rgba(20,22,28,0.1)" }
    : {
        text: "#FFFFFF",
        muted: "rgba(255,255,255,0.64)",
        faint: "rgba(255,255,255,0.12)",
      };
}
