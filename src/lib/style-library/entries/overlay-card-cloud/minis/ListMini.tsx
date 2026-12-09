import { rgba } from "../../../shared/rgba";
import { type MiniProps, pick } from "./mini-props";
import { TextBar } from "./TextBar";

/** Three rows, each a round mark and two lines of text, the first one ticked. */
export function ListMini({ accent, ink, variant }: MiniProps) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 16,
        marginTop: 2,
      }}
    >
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div
            style={{
              width: 38,
              height: 38,
              borderRadius: "50%",
              flex: "none",
              background: i === 0 ? accent : rgba(ink, 0.08),
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {i === 0 ? (
              <svg width={20} height={20} viewBox="0 0 20 20">
                <path
                  d="M4 10.5 L8.5 15 L16 6"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth={3}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            ) : null}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <TextBar
              width={90 + 60 * pick(variant, i)}
              ink={ink}
              strong={i === 0}
            />
            <TextBar
              width={60 + 50 * pick(variant, i + 5)}
              ink={ink}
              height={9}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
