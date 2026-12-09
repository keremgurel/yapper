import { interStack } from "../../../shared/ink";
import { rgba } from "../../../shared/rgba";
import { type MiniProps, pick } from "./mini-props";
import { TextBar } from "./TextBar";

/** A progress ring with its percentage, and two text bars beside it. */
export function RingMini({ accent, ink, variant }: MiniProps) {
  const share = 0.55 + 0.35 * pick(variant, 2);
  const r = 52;
  const round = 2 * Math.PI * r;
  return (
    <div
      style={{ display: "flex", alignItems: "center", gap: 20, height: "100%" }}
    >
      <div
        style={{ position: "relative", width: 128, height: 128, flex: "none" }}
      >
        <svg width={128} height={128} viewBox="0 0 128 128">
          <circle
            cx={64}
            cy={64}
            r={r}
            fill="none"
            stroke={rgba(accent, 0.16)}
            strokeWidth={14}
          />
          <circle
            cx={64}
            cy={64}
            r={r}
            fill="none"
            stroke={accent}
            strokeWidth={14}
            strokeLinecap="round"
            strokeDasharray={`${(round * share).toFixed(1)} ${round.toFixed(1)}`}
            transform="rotate(-90 64 64)"
          />
        </svg>
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: interStack,
            fontSize: 30,
            fontWeight: 800,
            letterSpacing: "-0.03em",
            color: ink,
          }}
        >
          {`${Math.round(share * 100)}%`}
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <TextBar width={70} ink={ink} strong />
        <TextBar width={56} ink={ink} />
        <TextBar width={40} ink={ink} />
      </div>
    </div>
  );
}
