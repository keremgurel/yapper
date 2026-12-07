"use client";

import { useStyleMedia } from "../../runtime/style-runtime";
import { interStack } from "../../shared/ink";
import { rgba } from "../../shared/rgba";
import { PAGE } from "./tour-camera";
import type { StopResponse } from "./tour-pointer";

const RADIUS = 44;
const PIN_R = 24;
/** The pin sits up and right of the spot it marks, so what was clicked stays readable. */
const PIN_OFFSET = 30;
/** The clicked area keeps its light; the rest of the page dims this much. */
const SPOT = { radius: 300, dim: 0.2 };

/**
 * The page in world pixels: the picture on a rounded sheet, the light on the
 * area just clicked, and a numbered pin at every stop already visited.
 */
export function TourPage({
  src,
  stops,
  responses,
  accent,
}: {
  src: string;
  stops: readonly { x: number; y: number }[];
  responses: readonly StopResponse[];
  accent: string;
}) {
  const { Image } = useStyleMedia();
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: PAGE.width,
        height: PAGE.height,
        borderRadius: RADIUS,
        overflow: "hidden",
        background: "#FFFFFF",
        boxShadow:
          "0 40px 120px rgba(0,0,0,0.45), 0 8px 24px rgba(0,0,0,0.3), 0 0 0 2px rgba(255,255,255,0.08)",
      }}
    >
      <Image
        src={src}
        alt=""
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: "50% 0%",
        }}
      />
      {stops.map((stop, k) =>
        responses[k].spot > 0.001 ? (
          <div
            key={`spot-${k}`}
            style={{
              position: "absolute",
              inset: 0,
              opacity: responses[k].spot,
              background: `radial-gradient(circle ${SPOT.radius}px at ${stop.x}px ${stop.y}px, rgba(12,14,20,0) 55%, rgba(12,14,20,${SPOT.dim}) 100%)`,
            }}
          />
        ) : null,
      )}
      {stops.map((stop, k) => {
        const pin = responses[k].pin;
        if (pin <= 0.001) return null;
        return (
          <div
            key={`pin-${k}`}
            style={{
              position: "absolute",
              left: stop.x + PIN_OFFSET - PIN_R,
              top: stop.y - PIN_OFFSET - PIN_R,
              width: PIN_R * 2,
              height: PIN_R * 2,
              borderRadius: PIN_R,
              boxSizing: "border-box",
              background: accent,
              border: "4px solid #FFFFFF",
              boxShadow: `0 6px 16px ${rgba(accent, 0.45)}`,
              transform: `scale(${pin.toFixed(4)})`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: interStack,
              fontSize: 24,
              fontWeight: 800,
              color: "#FFFFFF",
            }}
          >
            {k + 1}
          </div>
        );
      })}
    </div>
  );
}
