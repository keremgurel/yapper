const luminance = (hex: string): number => {
  const c = (i: number) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16) / 255;
  return 0.2126 * c(0) + 0.7152 * c(1) + 0.0722 * c(2);
};

/** True when dark ink reads better than white on `hex`. */
export const isLight = (hex: string): boolean => luminance(hex) > 0.5;

/** Dark or light ink for marks drawn on `hex`. */
export const inkOn = (hex: string): string =>
  isLight(hex) ? "#3A3C44" : "#F4F4F2";
