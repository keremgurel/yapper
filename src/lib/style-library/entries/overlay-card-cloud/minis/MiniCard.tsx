import type { ComponentType } from "react";
import { rgba } from "../../../shared/rgba";
import type { MiniKind } from "../cloud-seed";
import { CARD_H, CARD_W } from "../cloud-motion";
import { BarsMini } from "./BarsMini";
import { CalendarMini } from "./CalendarMini";
import { LineMini } from "./LineMini";
import { ListMini } from "./ListMini";
import type { MiniProps } from "./mini-props";
import { PhotoMini } from "./PhotoMini";
import { RingMini } from "./RingMini";
import { StatMini } from "./StatMini";
import { TogglesMini } from "./TogglesMini";

const FACES: Record<MiniKind, ComponentType<MiniProps>> = {
  bars: BarsMini,
  line: LineMini,
  list: ListMini,
  photo: PhotoMini,
  stat: StatMini,
  ring: RingMini,
  calendar: CalendarMini,
  toggles: TogglesMini,
};

/** One small app card: a rounded light face with a hairline edge, a soft shadow and its mini UI. */
export function MiniCard({
  kind,
  accent,
  cardColor,
  ink,
  variant,
}: {
  kind: MiniKind;
  accent: string;
  cardColor: string;
  ink: string;
  variant: number;
}) {
  const Face = FACES[kind];
  return (
    <div
      style={{
        position: "relative",
        width: CARD_W,
        height: CARD_H,
        borderRadius: 24,
        overflow: "hidden",
        boxSizing: "border-box",
        padding: 22,
        display: "flex",
        flexDirection: "column",
        background: cardColor,
        border: `1.5px solid ${rgba("#FFFFFF", 0.5)}`,
        boxShadow: `0 1px 0 ${rgba("#FFFFFF", 0.6)} inset, 0 24px 50px -18px ${rgba("#000000", 0.6)}`,
      }}
    >
      <Face accent={accent} ink={ink} variant={variant} />
    </div>
  );
}
