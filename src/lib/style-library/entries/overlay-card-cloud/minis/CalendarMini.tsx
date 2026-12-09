import { rgba } from "../../../shared/rgba";
import { type MiniProps, pick } from "./mini-props";
import { TextBar } from "./TextBar";

/** A month as a grid of days: posted days filled, a streak in full accent. */
export function CalendarMini({ accent, ink, variant }: MiniProps) {
  return (
    <>
      <TextBar width={84} ink={ink} strong />
      <div
        style={{
          marginTop: 16,
          display: "grid",
          gridTemplateColumns: "repeat(7, 1fr)",
          gap: 8,
        }}
      >
        {Array.from({ length: 28 }, (_, i) => {
          const streak = i >= 17 && i <= 22;
          const done = streak || pick(variant, i) > 0.45;
          return (
            <div
              key={i}
              style={{
                height: 22,
                borderRadius: 6,
                background: streak
                  ? accent
                  : done
                    ? rgba(accent, 0.3)
                    : rgba(ink, 0.07),
              }}
            />
          );
        })}
      </div>
    </>
  );
}
