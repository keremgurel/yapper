import type { StyleProps } from "../../format/style-definition";
import { BoxesLayout } from "../../shared/boxes/BoxesLayout";
import type { TakeContentSpecs } from "../../shared/take-content";
import { faceCamBoxes } from "./face-cam-boxes";
import type { FaceCamOptionSpecs } from "./options";

/** A clip on the whole frame with the speaker in a corner over it. */
export function SplitFaceCam({
  options,
  content,
  slots,
}: StyleProps<FaceCamOptionSpecs, TakeContentSpecs>) {
  return (
    <BoxesLayout
      boxes={faceCamBoxes(options)}
      backdrop={options}
      take={content.take}
      slots={slots}
      floatingTake
    />
  );
}
