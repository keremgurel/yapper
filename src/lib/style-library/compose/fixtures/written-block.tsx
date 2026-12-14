import {
  DesignFrame,
  interStack,
  presence,
  useStyleClock,
} from "@yapper/block-kit";

/**
 * A stand-in for a block Chirpy wrote: a solid bar in the colour option with
 * the title on it, centred on centerY. The Mac's compose tests draw it in the
 * sealed style host and look for the bar's colour.
 */
export default function Bar({
  options,
  content,
}: {
  options: { color?: string; centerY?: number };
  content: { title?: string };
}) {
  const { time, durationS } = useStyleClock();
  if (!content.title) return null;
  const centerY = Number(options.centerY ?? 960);
  return (
    <DesignFrame>
      <div
        style={{
          position: "absolute",
          left: 60,
          right: 60,
          top: centerY - 120,
          height: 240,
          background: String(options.color ?? "#FF0000"),
          opacity: time > 0.2 ? 1 : presence(time, durationS, 0.2, 0),
          color: "#FFFFFF",
          fontFamily: interStack,
          fontSize: 72,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {content.title}
      </div>
    </DesignFrame>
  );
}
