import { rgba } from "../../../shared/rgba";

/** A grey rounded bar standing in for a line of text. */
export function TextBar({
  width,
  ink,
  strong = false,
  height = 12,
}: {
  width: number | string;
  ink: string;
  strong?: boolean;
  height?: number;
}) {
  return (
    <div
      style={{
        width,
        height,
        borderRadius: height / 2,
        background: rgba(ink, strong ? 0.78 : 0.16),
        flex: "none",
      }}
    />
  );
}
