import { interStack } from "../../shared/ink";
import { RisingWords } from "../../shared/RisingWords";

/** The recipe's title timing at 30 fps: in from frame 8, 4 frames apart, 22 frames each. */
const START_S = 8 / 30;
const GAP_S = 4 / 30;
const WORD_S = 22 / 30;

/** The hook, centred on `y`, its words rising out of soft focus one after another. */
export function HookTitle({
  text,
  size,
  y,
}: {
  text: string;
  size: number;
  y: number;
}) {
  return (
    <RisingWords
      text={text}
      size={size}
      startS={START_S}
      gapS={GAP_S}
      wordS={WORD_S}
      style={{
        position: "absolute",
        left: 80,
        right: 80,
        top: y,
        transform: "translateY(-50%)",
        fontFamily: interStack,
        fontWeight: 800,
        lineHeight: 1.02,
        letterSpacing: "-0.035em",
        color: "#FFFFFF",
        textShadow: "0 2px 30px rgba(0,0,0,0.55)",
      }}
    />
  );
}
