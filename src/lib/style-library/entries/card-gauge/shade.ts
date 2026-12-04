/** `hex` moved `amount` of the way to `toward` (white or black), as `#RRGGBB`. */
function mixHex(hex: string, toward: number, amount: number): string {
  const out = [0, 1, 2].map((i) => {
    const c = parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
    return Math.round(c + (toward - c) * amount)
      .toString(16)
      .padStart(2, "0");
  });
  return `#${out.join("")}`.toUpperCase();
}

export const lighter = (hex: string, amount: number) =>
  mixHex(hex, 255, amount);
export const darker = (hex: string, amount: number) => mixHex(hex, 0, amount);
