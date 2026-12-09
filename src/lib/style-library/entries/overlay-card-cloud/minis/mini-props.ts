export interface MiniProps {
  accent: string;
  /** Text and line colour for the card's face. */
  ink: string;
  variant: number;
}

/** A value from 0 to 1 for item `i` of a card, fixed by the card's variant. */
export const pick = (variant: number, i: number): number => {
  const x = Math.sin((variant * 31 + i * 7.3) * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};
