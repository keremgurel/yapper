import { interStack } from "../../shared/ink";
import {
  calloutBeats,
  COLUMN,
  columnRows,
  leaderPath,
  rightEdgeMiddle,
} from "./callout-layout";
import { project, type Camera } from "./explode-motion";
import type { ScenePalette } from "./palette";
import type { LayerLabel } from "./parse-layers";
import { PAGE, PHONE_LAYERS } from "./phone-layers";

/**
 * A numbered label for each rising layer in a column on the right. A guide
 * line draws from the layer's outer edge, wherever the orbiting camera has
 * put it, then the label rises. Labels leave before the layers drop.
 */
export function Callouts({
  f,
  camera,
  labels,
  layerOf,
  lifts,
  palette,
}: {
  f: number;
  camera: Camera;
  labels: readonly LayerLabel[];
  /** The layer index each label points at. */
  layerOf: readonly number[];
  lifts: readonly number[];
  palette: ScenePalette;
}) {
  const anchors = labels.map((_, k) => {
    const layer = PHONE_LAYERS[layerOf[k]];
    const z = layer.z * (lifts[layerOf[k]] ?? 0) + 2;
    const corners = [
      [layer.x, layer.y],
      [layer.x + layer.w, layer.y],
      [layer.x, layer.y + layer.h],
      [layer.x + layer.w, layer.y + layer.h],
    ].map(([x, y]) => project(camera, PAGE, x, y, z));
    return rightEdgeMiddle(corners);
  });
  const rows = columnRows(anchors.map((a) => a.y));

  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {labels.map((label, k) => {
        const beats = calloutBeats(f, k);
        if (beats.draw <= 0 || beats.out >= 1) return null;
        const anchor = anchors[k];
        const path = leaderPath(anchor, rows[k]);
        return (
          <div key={k}>
            <svg
              width={1080}
              height={1920}
              style={{ position: "absolute", inset: 0, opacity: 1 - beats.out }}
            >
              <path
                d={path.d}
                fill="none"
                stroke={palette.accent}
                strokeWidth={3}
                strokeLinejoin="round"
                strokeDasharray={`${path.length} ${path.length}`}
                strokeDashoffset={path.length * (1 - beats.draw)}
              />
              <circle
                cx={anchor.x}
                cy={anchor.y}
                r={10 * Math.min(1, beats.draw * 3)}
                fill={palette.accent}
                stroke="#FFFFFF"
                strokeWidth={4}
              />
            </svg>
            <div
              style={{
                position: "absolute",
                left: COLUMN.x,
                right: 60,
                top: rows[k] - 34,
                opacity: beats.rise * (1 - beats.out),
                transform: `translateY(${((1 - beats.rise) * 22 - beats.out * 10).toFixed(2)}px)`,
                fontFamily: interStack,
              }}
            >
              <div style={{ display: "flex", alignItems: "baseline", gap: 14 }}>
                <span
                  style={{
                    fontSize: 26,
                    fontWeight: 700,
                    fontVariantNumeric: "tabular-nums",
                    color: palette.accent,
                  }}
                >
                  {String(k + 1).padStart(2, "0")}
                </span>
                <span
                  style={{
                    fontSize: 44,
                    fontWeight: 760,
                    lineHeight: 1.05,
                    letterSpacing: "-0.03em",
                    color: palette.text,
                    overflowWrap: "anywhere",
                  }}
                >
                  {label.title}
                </span>
              </div>
              {label.detail ? (
                <div
                  style={{
                    marginTop: 8,
                    fontSize: 30,
                    fontWeight: 500,
                    lineHeight: 1.2,
                    color: palette.textMuted,
                  }}
                >
                  {label.detail}
                </div>
              ) : null}
            </div>
          </div>
        );
      })}
    </div>
  );
}
