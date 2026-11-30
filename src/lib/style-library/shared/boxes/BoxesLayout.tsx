import type { ReactNode } from "react";
import type { OptionValues } from "../../format/option-spec";
import { DesignFrame } from "../../runtime/design-frame";
import { Backdrop } from "../backdrop/Backdrop";
import type { BackdropOptionSpecs } from "../backdrop/backdrop-options";
import type { LayoutBoxes } from "./layout-boxes";
import { SlotBox } from "./SlotBox";
import { TakeBox } from "./TakeBox";

/**
 * Draws a layout from its boxes: the backdrop, the boxes that sit under the
 * take, the take, then the boxes over it. Layouts cut in whole, with no
 * travel, so captions never slide.
 */
export function BoxesLayout({
  boxes,
  backdrop,
  take,
  slots,
  floatingTake = false,
}: {
  boxes: LayoutBoxes;
  backdrop: OptionValues<BackdropOptionSpecs>;
  take: string | null;
  slots: Record<string, ReactNode>;
  floatingTake?: boolean;
}) {
  const filled = boxes.slots.filter((spec) => slots[spec.slot]);
  const draw = (behind: boolean) =>
    filled
      .filter((spec) => spec.behindTake === behind)
      .map((spec) => (
        <SlotBox key={spec.slot} spec={spec}>
          {slots[spec.slot]}
        </SlotBox>
      ));
  return (
    <DesignFrame style={{ backgroundColor: "#000000" }}>
      <Backdrop options={backdrop} take={take} />
      {draw(true)}
      {take ? (
        <TakeBox take={take} spec={boxes.take} shadow={floatingTake} />
      ) : null}
      {draw(false)}
    </DesignFrame>
  );
}
