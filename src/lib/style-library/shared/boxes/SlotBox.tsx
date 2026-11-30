import type { ReactNode } from "react";
import { interStack } from "../ink";
import type { SlotBoxSpec } from "./layout-boxes";

/** One box of a layout with whatever its slot holds, centred and cut to the box. */
export function SlotBox({
  spec,
  children,
}: {
  spec: SlotBoxSpec;
  children: ReactNode;
}) {
  return (
    <div
      style={{
        position: "absolute",
        ...spec.box,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
        borderRadius: spec.radius,
        fontFamily: interStack,
        color: "#FFFFFF",
      }}
    >
      {children}
    </div>
  );
}
