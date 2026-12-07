import { rgba } from "../../shared/rgba";
import { chromeStages } from "./relay-motion";
import { overlayLayer } from "./word-type";

/** Bright top, dark waist, bright foot: reads as polished metal. */
const CHROME =
  "linear-gradient(180deg, #F4F5F8 8%, #BCC0C9 40%, #4B4F58 52%, #8D929C 62%, #E3E5EA 88%)";

interface Props {
  f: number;
  word: string;
  size: number;
  color: string;
  sheenColor: string;
}

/**
 * The last word's fill: chrome, then a narrow warm sheen sweeping left to
 * right, then a beat later clean colour with one bloom.
 */
export function ChromeFill({ f, word, size, color, sheenColor }: Props) {
  const { chrome, sweep, white, bloom } = chromeStages(f);
  const layer = overlayLayer(size);
  const clipText = {
    color: "transparent",
    WebkitBackgroundClip: "text",
    backgroundClip: "text",
  } as const;
  const sweeping = sweep > 0 && sweep < 1 ? 1 : 0;
  return (
    <>
      <div
        style={{
          ...layer,
          ...clipText,
          backgroundImage: CHROME,
          opacity: chrome * (1 - white),
        }}
      >
        {word}
      </div>
      <div
        style={{
          ...layer,
          ...clipText,
          backgroundImage: `linear-gradient(100deg, transparent 38%, ${rgba(sheenColor, 0.7)} 45%, #FFFFFF 50%, ${rgba(sheenColor, 0.7)} 55%, transparent 62%)`,
          backgroundSize: "300% 100%",
          backgroundPosition: `${(100 - 100 * sweep).toFixed(2)}% 0`,
          opacity: chrome * (1 - white) * sweeping,
        }}
      >
        {word}
      </div>
      <div
        style={{
          ...layer,
          color,
          opacity: white,
          textShadow: `0 0 ${(30 * bloom).toFixed(1)}px ${rgba(color, 0.35 * bloom)}, 0 0 ${(90 * bloom).toFixed(1)}px ${rgba(color, 0.22 * bloom)}, 0 2px 24px rgba(0,0,0,0.35)`,
        }}
      >
        {word}
      </div>
    </>
  );
}
