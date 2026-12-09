import { rgba } from "../../../shared/rgba";
import { type MiniProps, pick } from "./mini-props";
import { TextBar } from "./TextBar";

/** A small bar chart: a title, then seven bars, the last one in full accent. */
export function BarsMini({ accent, ink, variant }: MiniProps) {
  return (
    <>
      <TextBar width={110} ink={ink} strong />
      <div
        style={{
          flex: 1,
          display: "flex",
          alignItems: "flex-end",
          gap: 10,
          marginTop: 16,
        }}
      >
        {Array.from({ length: 7 }, (_, i) => (
          <div
            key={i}
            style={{
              flex: 1,
              height: `${32 + 62 * (i === 6 ? 1 : pick(variant, i) * 0.85)}%`,
              borderRadius: 6,
              background: i === 6 ? accent : rgba(accent, 0.28),
            }}
          />
        ))}
      </div>
    </>
  );
}
