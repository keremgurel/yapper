import { AbsoluteFill, interpolate, Easing, useCurrentFrame } from "remotion";

// The stand-in clip that sits in a layout's picture box in previews: a made-up
// dashboard whose numbers count up, whose line draws in, and where a pointer
// clicks the latest point. Rendered once to public/style-samples/stand-in-screen.mp4
// (`npx remotion render sample-screen ../public/style-samples/stand-in-screen.mp4`),
// so every layout preview has something moving in its box. No product, no real figures.

export const SAMPLE_SCREEN = {
  width: 1600,
  height: 1000,
  fps: 30,
  frames: 180,
};
/** The tall, dark version, for layouts where the clip fills the whole frame and captions sit on it. */
export const SAMPLE_SCREEN_TALL = {
  width: 1080,
  height: 1920,
  fps: 30,
  frames: 180,
};

const POINTS = [
  0.18, 0.22, 0.2, 0.31, 0.36, 0.34, 0.46, 0.52, 0.61, 0.66, 0.79, 0.88,
];
const WIDE = {
  chart: { x: 80, y: 330, w: 1440, h: 560 },
  tiles: [
    { x: 80, y: 70 },
    { x: 560, y: 70 },
  ],
};
const TALL = {
  chart: { x: 70, y: 760, w: 940, h: 620 },
  tiles: [
    { x: 70, y: 300 },
    { x: 570, y: 300 },
  ],
};
const ease = Easing.bezier(0.22, 1, 0.36, 1);

type Chart = { x: number; y: number; w: number; h: number };
const pointOn = (CHART: Chart) => (i: number) => ({
  x: CHART.x + (i / (POINTS.length - 1)) * CHART.w,
  y: CHART.y + CHART.h * (1 - POINTS[i]),
});

export const SampleScreen: React.FC<{ tall?: boolean }> = ({
  tall = false,
}) => {
  const f = useCurrentFrame();
  const shape = tall ? TALL : WIDE;
  const CHART = shape.chart;
  const pointAt = pointOn(CHART);
  const size = tall ? SAMPLE_SCREEN_TALL : SAMPLE_SCREEN;
  const theme = tall
    ? {
        page: "#0E1117",
        tile: "#1A1F2B",
        ink: "#F3F5F9",
        muted: "#8B93A3",
        grid: "#1F2532",
      }
    : {
        page: "#FFFFFF",
        tile: "#F1F3F7",
        ink: "#111827",
        muted: "#5B6472",
        grid: "#EEF0F4",
      };
  const draw = interpolate(f, [12, 96], [0, 1], {
    easing: ease,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const count = interpolate(f, [6, 80], [0, 1], {
    easing: ease,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fadeOut = interpolate(f, [160, 179], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const shown = draw * (POINTS.length - 1);
  const last = Math.floor(shown);
  const pts = POINTS.slice(0, last + 1).map((_, i) => pointAt(i));
  if (last < POINTS.length - 1) {
    const a = pointAt(last);
    const b = pointAt(last + 1);
    const t = shown - last;
    pts.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
  }
  const line = pts
    .map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join(" ");
  const head = pts[pts.length - 1];
  const area = `${line} L${head.x.toFixed(1)},${CHART.y + CHART.h} L${CHART.x},${CHART.y + CHART.h} Z`;

  // The pointer glides in after the line lands and clicks the newest point.
  const glide = interpolate(f, [100, 132], [0, 1], {
    easing: ease,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const end = pointAt(POINTS.length - 1);
  const start = tall ? { x: 760, y: 1640 } : { x: 1180, y: 980 };
  const cursor = {
    x: start.x + (end.x - start.x) * glide,
    y: start.y + (end.y - start.y) * glide,
  };
  const click = interpolate(f, [134, 150], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        background: theme.page,
        fontFamily: "Inter, Helvetica, Arial, sans-serif",
        opacity: fadeOut,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: shape.tiles[0].x,
          top: shape.tiles[0].y,
          width: 440,
          height: 200,
          borderRadius: 22,
          background: "#3B6EF5",
          color: "#fff",
          padding: "34px 40px",
          boxSizing: "border-box",
        }}
      >
        <div style={{ fontSize: 34, opacity: 0.85 }}>Visitors</div>
        <div style={{ fontSize: 84, fontWeight: 800, letterSpacing: -2 }}>
          {(12.4 * count).toFixed(1)}K
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: shape.tiles[1].x,
          top: shape.tiles[1].y,
          width: 440,
          height: 200,
          borderRadius: 22,
          background: theme.tile,
          color: theme.ink,
          padding: "34px 40px",
          boxSizing: "border-box",
        }}
      >
        <div style={{ fontSize: 34, color: theme.muted }}>Signups</div>
        <div style={{ fontSize: 84, fontWeight: 800, letterSpacing: -2 }}>
          {Math.round(1284 * count).toLocaleString("en-US")}
        </div>
      </div>
      <svg
        width={size.width}
        height={size.height}
        style={{ position: "absolute", inset: 0 }}
      >
        <defs>
          <linearGradient id="area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#3B6EF5" stopOpacity="0.28" />
            <stop offset="1" stopColor="#3B6EF5" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0, 1, 2, 3].map((k) => (
          <line
            key={k}
            x1={CHART.x}
            x2={CHART.x + CHART.w}
            y1={CHART.y + (k * CHART.h) / 3}
            y2={CHART.y + (k * CHART.h) / 3}
            stroke={theme.grid}
            strokeWidth={2}
          />
        ))}
        <path d={area} fill="url(#area)" />
        <path
          d={line}
          fill="none"
          stroke="#3B6EF5"
          strokeWidth={8}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle
          cx={head.x}
          cy={head.y}
          r={14}
          fill={theme.page}
          stroke="#3B6EF5"
          strokeWidth={6}
        />
        {click > 0 && click < 1 && (
          <circle
            cx={end.x}
            cy={end.y}
            r={20 + 60 * click}
            fill="none"
            stroke="#3B6EF5"
            strokeOpacity={1 - click}
            strokeWidth={4}
          />
        )}
        <path
          transform={`translate(${cursor.x} ${cursor.y}) scale(${1 - 0.12 * Math.sin(click * Math.PI)})`}
          d="M0,0 L0,44 L12,33 L20,52 L28,48 L20,30 L36,30 Z"
          fill={tall ? "#FFFFFF" : "#111827"}
          stroke={tall ? "#111827" : "#FFFFFF"}
          strokeWidth={3}
          strokeLinejoin="round"
        />
      </svg>
    </AbsoluteFill>
  );
};
