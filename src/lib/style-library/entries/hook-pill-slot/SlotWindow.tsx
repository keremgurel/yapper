import { useId } from "react";
import { interStack } from "../../shared/ink";
import { Flying } from "./Flying";
import {
  inPose,
  landPose,
  lastOutPose,
  outPose,
  type SlotState,
} from "./slot-motion";
import { SlotPill } from "./SlotPill";
import { VerticalBlur } from "./VerticalBlur";

/** How far past the pill the window reaches before it fades out. */
const REACH = 70;
const FADE = 46;

interface Props {
  state: SlotState;
  pills: readonly string[];
  final: string;
  pillSize: number;
  finalSize: number;
  centerY: number;
  pillColor: string;
  pillTextColor: string;
  textColor: string;
}

/**
 * The slot: a strip across the frame, faded at top and bottom, that the
 * pills roll through. Old pills leave through the top edge before they can
 * reach the sentence above, new ones come up through the bottom.
 */
export function SlotWindow(props: Props) {
  const { state, pills, final, pillSize, centerY } = props;
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const ids = { in: `ps-in-${uid}`, out: `ps-out-${uid}` };
  const height = Math.round(pillSize * 1.64) + REACH * 2;
  const pill = (label: string, lift: number) => (
    <SlotPill
      label={label}
      size={pillSize}
      lift={lift}
      color={props.pillColor}
      textColor={props.pillTextColor}
    />
  );

  const finale = state.kind === "finale";
  const pIn = finale
    ? landPose(state.sinceF)
    : inPose(state.beatF, state.index === 0);
  const leaving = finale ? pills[pills.length - 1] : pills[state.index - 1];
  const pOut = finale ? lastOutPose(state.sinceF) : outPose(state.beatF);

  const incoming = finale ? (
    final ? (
      <Flying pose={pIn} origin="top" blurId={ids.in}>
        <span
          style={{
            display: "block",
            fontFamily: interStack,
            fontWeight: 800,
            fontSize: props.finalSize,
            lineHeight: 1.1,
            letterSpacing: "-0.035em",
            whiteSpace: "nowrap",
            color: props.textColor,
            textShadow: "0 2px 24px rgba(0,0,0,0.45)",
          }}
        >
          {final}
        </span>
      </Flying>
    ) : null
  ) : (
    <Flying pose={pIn} origin="top" blurId={ids.in}>
      {pill(pills[state.index], pIn.lift)}
    </Flying>
  );
  const outgoing = leaving ? (
    <Flying pose={pOut} origin="bottom" blurId={ids.out}>
      {pill(leaving, pOut.lift)}
    </Flying>
  ) : null;

  const mask = `linear-gradient(to bottom, transparent 0, #000 ${FADE}px, #000 calc(100% - ${FADE}px), transparent 100%)`;
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: centerY - height / 2,
        height,
        perspective: 1400,
        WebkitMaskImage: mask,
        maskImage: mask,
      }}
    >
      <VerticalBlur id={ids.in} amount={pIn.blur} />
      <VerticalBlur id={ids.out} amount={pOut.blur} />
      {outgoing}
      {incoming}
    </div>
  );
}
