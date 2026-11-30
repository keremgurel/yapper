import type { ReactNode } from "react";
import type { FrameBox } from "../../shared/boxes/layout-boxes";
import { interStack } from "../../shared/ink";

/** The side of the seam the camera is not on. Whatever is put here is centred, or fills it when it asks to. */
export function TopArea({
  box,
  children,
}: {
  box: FrameBox;
  children: ReactNode;
}) {
  return (
    <div
      style={{
        position: "absolute",
        ...box,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
        fontFamily: interStack,
        color: "#FFFFFF",
      }}
    >
      {children}
    </div>
  );
}
