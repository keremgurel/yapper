/**
 * The drawn avatars' colours: soft two-stop gradients, light at the top
 * left and deeper at the bottom right, picked in turn so neighbours differ.
 * Muted on purpose, so a row of them reads as portraits and not as stickers.
 */
export const AVATAR_GRADIENTS: readonly (readonly [string, string])[] = [
  ["#FFC4A3", "#F0785A"],
  ["#A9CCFF", "#5B7FE8"],
  ["#B4E8D2", "#3BA88E"],
  ["#DCC6FF", "#8E6BE0"],
  ["#FFE0A3", "#E29A2E"],
  ["#FFC2D4", "#D9628C"],
];

export const gradientFor = (index: number) =>
  AVATAR_GRADIENTS[index % AVATAR_GRADIENTS.length];
