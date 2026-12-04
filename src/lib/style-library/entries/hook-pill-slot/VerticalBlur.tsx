/** A blur along y only, the way a fast vertical move smears. Nothing is drawn below 0.3 px. */
export function VerticalBlur({ id, amount }: { id: string; amount: number }) {
  return (
    <svg width={0} height={0} style={{ position: "absolute" }} aria-hidden>
      <filter id={id} x="-10%" y="-60%" width="120%" height="220%">
        <feGaussianBlur stdDeviation={`0 ${amount.toFixed(2)}`} />
      </filter>
    </svg>
  );
}

export const blurFilter = (id: string, amount: number) =>
  amount > 0.3 ? `url(#${id})` : undefined;
