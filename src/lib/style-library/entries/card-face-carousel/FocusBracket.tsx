import { rgba } from "../../shared/rgba";

const BOX = 292;
const ARM = 62;
const STROKE = 7;

/**
 * Four corner marks around the face in focus, like a camera locking on.
 * They spread while the queue moves and close in as a face lands.
 */
export function FocusBracket({ open, color }: { open: number; color: string }) {
  const half = (BOX / 2) * (1 + 0.1 * open);
  const corners = [
    { x: -1, y: -1 },
    { x: 1, y: -1 },
    { x: -1, y: 1 },
    { x: 1, y: 1 },
  ] as const;
  return (
    <>
      {corners.map((c, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: c.x < 0 ? -half : half - ARM,
            top: c.y < 0 ? -half : half - ARM,
            width: ARM,
            height: ARM,
            boxSizing: "border-box",
            borderStyle: "solid",
            borderColor: color,
            borderWidth: `${c.y < 0 ? STROKE : 0}px ${c.x > 0 ? STROKE : 0}px ${c.y > 0 ? STROKE : 0}px ${c.x < 0 ? STROKE : 0}px`,
            borderTopLeftRadius: c.x < 0 && c.y < 0 ? 26 : 0,
            borderTopRightRadius: c.x > 0 && c.y < 0 ? 26 : 0,
            borderBottomLeftRadius: c.x < 0 && c.y > 0 ? 26 : 0,
            borderBottomRightRadius: c.x > 0 && c.y > 0 ? 26 : 0,
            filter: `drop-shadow(0 2px 6px ${rgba("#000000", 0.35)})`,
          }}
        />
      ))}
    </>
  );
}
