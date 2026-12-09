import { rgba } from "../../../shared/rgba";
import type { MiniProps } from "./mini-props";

/** Soft landscapes: a sky, a low sun and two layers of hills. No photos are used. */
const SCENES = [
  {
    sky: ["#FFD9A8", "#F57C6B"],
    sun: "#FFF4DC",
    hills: ["#B5566A", "#6E3150"],
  },
  {
    sky: ["#BFD8FF", "#5C86E8"],
    sun: "#FFFFFF",
    hills: ["#3E5FB0", "#253C78"],
  },
  {
    sky: ["#D9F0C8", "#6DB38E"],
    sun: "#FFFBE8",
    hills: ["#3F8A6A", "#245944"],
  },
  {
    sky: ["#E6D0FF", "#8366D1"],
    sun: "#FFE9F2",
    hills: ["#5E4799", "#372A63"],
  },
] as const;

export function PhotoMini({ variant }: MiniProps) {
  const s = SCENES[variant % SCENES.length];
  const sunX = 60 + (variant % 7) * 22;
  return (
    <svg
      width={270}
      height={200}
      viewBox="0 0 270 200"
      style={{ position: "absolute", inset: 0 }}
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id={`cloud-sky-${variant}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={s.sky[0]} />
          <stop offset="1" stopColor={s.sky[1]} />
        </linearGradient>
        <radialGradient id={`cloud-sun-${variant}`}>
          <stop offset="0" stopColor={s.sun} stopOpacity={1} />
          <stop offset="0.45" stopColor={s.sun} stopOpacity={0.9} />
          <stop offset="1" stopColor={s.sun} stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect width={270} height={200} fill={`url(#cloud-sky-${variant})`} />
      <circle cx={sunX} cy={92} r={58} fill={`url(#cloud-sun-${variant})`} />
      <path
        d="M0 140 C 50 112, 90 118, 140 134 S 230 118, 270 126 L270 200 L0 200 Z"
        fill={s.hills[0]}
        opacity={0.85}
      />
      <path
        d="M0 168 C 60 146, 120 150, 170 164 S 240 158, 270 150 L270 200 L0 200 Z"
        fill={s.hills[1]}
      />
      <rect width={270} height={200} fill={rgba("#000000", 0.04)} />
    </svg>
  );
}
