/** The drawing is 26 x 30 units; this is its size on the design frame. */
const W = 104;
const H = 120;
/** Where the tip sits inside the drawing, in pixels. */
const TIP = { x: (4 / 26) * W, y: (2 / 30) * H };

/**
 * A big dark arrow with a white outline and two soft shadows, the system
 * pointer blown up for a phone screen. Pressing shrinks it 12% about its tip.
 */
export function Cursor({
  x,
  y,
  press,
  opacity,
}: {
  x: number;
  y: number;
  press: number;
  opacity: number;
}) {
  if (opacity <= 0) return null;
  return (
    <svg
      width={W}
      height={H}
      viewBox="0 0 26 30"
      aria-hidden
      style={{
        position: "absolute",
        left: x - TIP.x,
        top: y - TIP.y,
        opacity,
        transform: `scale(${(1 - press * 0.12).toFixed(3)})`,
        transformOrigin: `${TIP.x}px ${TIP.y}px`,
        filter: `drop-shadow(0 ${2 - press}px ${3 - press}px rgba(10,12,20,0.35)) drop-shadow(0 ${14 - press * 8}px ${20 - press * 8}px rgba(10,12,20,0.3))`,
      }}
    >
      <path
        d="M4 2 L4 24 L9.5 18.5 L13 27 L16.8 25.4 L13.3 17 L21 17 Z"
        fill="#111318"
        stroke="#FFFFFF"
        strokeWidth={1.7}
        strokeLinejoin="round"
      />
    </svg>
  );
}
