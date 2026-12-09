import { blurRise } from "../../shared/blur-rise";
import { interStack } from "../../shared/ink";

/** The line under the cluster once it has formed, rising out of soft focus. */
export function ClusterTitle({
  text,
  shown,
  color,
  top,
}: {
  text: string;
  shown: number;
  color: string;
  top: number;
}) {
  if (!text || shown <= 0) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: 70,
        width: 940,
        top,
        textAlign: "center",
        fontFamily: interStack,
        fontSize: 74,
        fontWeight: 800,
        letterSpacing: "-0.04em",
        lineHeight: 1.05,
        color,
        textWrap: "balance",
      }}
    >
      <span style={blurRise(shown, 34, 16)}>{text}</span>
    </div>
  );
}
