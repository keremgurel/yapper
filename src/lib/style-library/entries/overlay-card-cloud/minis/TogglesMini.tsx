import { rgba } from "../../../shared/rgba";
import { type MiniProps, pick } from "./mini-props";
import { TextBar } from "./TextBar";

/** Three settings rows, each a text bar and a switch, two of them on. */
export function TogglesMini({ accent, ink, variant }: MiniProps) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 20,
        marginTop: 6,
      }}
    >
      {[0, 1, 2].map((i) => {
        const on = i !== 1;
        return (
          <div
            key={i}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <TextBar
              width={100 + 40 * pick(variant, i)}
              ink={ink}
              strong={i === 0}
            />
            <div
              style={{
                position: "relative",
                width: 68,
                height: 38,
                borderRadius: 19,
                background: on ? accent : rgba(ink, 0.14),
              }}
            >
              <div
                style={{
                  position: "absolute",
                  top: 4,
                  left: on ? 34 : 4,
                  width: 30,
                  height: 30,
                  borderRadius: "50%",
                  background: "#FFFFFF",
                  boxShadow: `0 2px 4px ${rgba("#000000", 0.18)}`,
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
