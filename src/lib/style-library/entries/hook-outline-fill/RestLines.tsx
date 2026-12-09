import { interStack } from "../../shared/ink";
import { REST_LINE_HEIGHT, REST_SIZE } from "./fill-layout";
import { restIn } from "./fill-motion";

const RISE_PX = 20;
const BLUR_PX = 8;

/** The rest of the hook in plain white, each line rising out of soft focus. */
export function RestLines({
  lines,
  time,
  top,
  color,
}: {
  lines: string[];
  time: number;
  top: number;
  color: string;
}) {
  return (
    <>
      {lines.map((line, i) => {
        const p = restIn(time, i);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 0,
              width: 1080,
              top: top + i * REST_SIZE * REST_LINE_HEIGHT,
              textAlign: "center",
              whiteSpace: "nowrap",
              opacity: p,
              transform: `translateY(${((1 - p) * RISE_PX).toFixed(2)}px)`,
              filter:
                p < 0.999
                  ? `blur(${((1 - p) * BLUR_PX).toFixed(2)}px)`
                  : undefined,
              fontFamily: interStack,
              fontWeight: 700,
              fontSize: REST_SIZE,
              lineHeight: REST_LINE_HEIGHT,
              letterSpacing: "-0.03em",
              color,
              textShadow:
                "0 2px 20px rgba(0,0,0,0.45), 0 1px 3px rgba(0,0,0,0.3)",
            }}
          >
            {line}
          </div>
        );
      })}
    </>
  );
}
