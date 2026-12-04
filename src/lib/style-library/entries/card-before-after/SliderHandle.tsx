import { useId } from "react";
import { rgba } from "../../shared/rgba";
import { inkOn, isLight } from "./ink-on";
import type { SliderPose } from "./slider-motion";

const KNOB = 84;

/** Two soft shadows whose spread follows how high the knob is, the recipe's softShadow. */
const softShadow = (e: number) =>
  `0 ${(0.5 + e * 0.06).toFixed(1)}px ${(1 + e * 0.18).toFixed(1)}px rgba(16,18,26,${(0.12 / (1 + e / 24)).toFixed(3)}), ` +
  `0 ${(e * 0.55).toFixed(1)}px ${(e * 1.3).toFixed(1)}px ${(-e * 0.22).toFixed(1)}px rgba(16,18,26,${(0.08 + (Math.min(e, 64) / 64) * 0.22).toFixed(3)})`;

/**
 * The divider line and its round knob with two arrows. While it is thrown
 * the knob stretches sideways and both blur along the direction of travel.
 */
export function SliderHandle({
  pose,
  color,
}: {
  pose: SliderPose;
  color: string;
}) {
  const blurId = useId().replace(/:/g, "");
  const blurred = pose.blurPx > 0.35;
  const light = isLight(color);
  const arrows = inkOn(color);

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        filter: blurred ? `url(#${blurId})` : undefined,
        pointerEvents: "none",
      }}
    >
      {blurred ? (
        <svg width={0} height={0} style={{ position: "absolute" }} aria-hidden>
          <filter id={blurId} x="-50%" y="-10%" width="200%" height="120%">
            <feGaussianBlur stdDeviation={`${pose.blurPx.toFixed(2)} 0`} />
          </filter>
        </svg>
      ) : null}
      <div
        style={{
          position: "absolute",
          top: 0,
          bottom: 0,
          left: `calc(${pose.at.toFixed(3)}% - 1.5px)`,
          width: 3,
          background: color,
          boxShadow: `0 0 0 1px rgba(16,18,26,0.10), 0 0 22px rgba(16,18,26,0.22)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          top: "50%",
          left: `${pose.at.toFixed(3)}%`,
          width: KNOB,
          height: KNOB,
          marginLeft: -KNOB / 2,
          marginTop: -KNOB / 2,
          borderRadius: KNOB / 2,
          boxSizing: "border-box",
          background: color,
          border: "1px solid rgba(20,22,28,0.14)",
          boxShadow: `inset 0 1px 0 ${rgba("#FFFFFF", light ? 1 : 0.25)}, inset 0 -8px 14px rgba(16,18,26,0.06), ${softShadow(pose.elevation)}`,
          transform: `scale(${(pose.press * pose.stretch).toFixed(4)}, ${pose.press.toFixed(4)})`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <svg
          width={40}
          height={22}
          viewBox="0 0 36 20"
          style={{ display: "block" }}
        >
          <path
            d="M11 3 L4 10 L11 17"
            fill="none"
            stroke={arrows}
            strokeWidth={2.6}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M25 3 L32 10 L25 17"
            fill="none"
            stroke={arrows}
            strokeWidth={2.6}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </div>
  );
}
