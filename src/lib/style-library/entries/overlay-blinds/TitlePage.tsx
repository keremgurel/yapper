"use client";

import { DESIGN_FRAME } from "../../runtime/design-frame";
import { interStack } from "../../shared/ink";

/**
 * The full closed wall: slat colour and the title in the middle. Each slat
 * shows its own band of this page, so the title is cut across them.
 */
export function TitlePage({
  title,
  slatColor,
  titleColor,
}: {
  title: string;
  slatColor: string;
  titleColor: string;
}) {
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: DESIGN_FRAME.width,
        height: DESIGN_FRAME.height,
        background: slatColor,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {title ? (
        <div
          style={{
            width: DESIGN_FRAME.width - 160,
            textAlign: "center",
            fontFamily: interStack,
            fontSize: 180,
            fontWeight: 800,
            lineHeight: 0.96,
            letterSpacing: "-0.05em",
            color: titleColor,
            overflowWrap: "anywhere",
          }}
        >
          {title}
        </div>
      ) : null}
    </div>
  );
}
