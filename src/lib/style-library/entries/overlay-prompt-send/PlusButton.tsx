import { rgba } from "../../shared/rgba";

/** The quiet add button on the left of the toolbar: an outlined circle with a plus. */
export function PlusButton({ ink }: { ink: string }) {
  return (
    <div
      style={{
        width: 80,
        height: 80,
        borderRadius: "50%",
        boxSizing: "border-box",
        border: `2.5px solid ${rgba(ink, 0.14)}`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <svg width={34} height={34} viewBox="0 0 34 34" aria-hidden>
        <path
          d="M17 5 V29 M5 17 H29"
          stroke={rgba(ink, 0.6)}
          strokeWidth={3.6}
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}
