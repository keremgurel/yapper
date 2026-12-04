import type { CSSProperties, ReactNode } from "react";
import { useStyleMedia } from "../../runtime/style-runtime";

const VIDEO = /\.(mp4|mov|webm|m4v)(\?|#|$)/i;

/** The recipe's untreated look: slightly soft, almost grey, low contrast, under a warm grey haze. */
const UNTREATED = "blur(1.6px) saturate(0.18) contrast(0.72) brightness(1.04)";
const HAZE =
  "linear-gradient(180deg, rgba(214,212,206,0.30), rgba(196,194,188,0.38))";

const fill: CSSProperties = { position: "absolute", inset: 0 };

/**
 * One version of the comparison filling the card: the picture or clip, its
 * label, and an optional clip from the right so only the part left of the
 * divider shows. `untreated` softens a picture that stands in for a missing before.
 */
export function VersionPicture({
  src,
  untreated = false,
  revealTo,
  children,
}: {
  src: string;
  untreated?: boolean;
  /** Show only the part left of this percentage of the width. */
  revealTo?: number;
  children?: ReactNode;
}) {
  const { Video, Image } = useStyleMedia();
  const Media = VIDEO.test(src) ? Video : Image;
  return (
    <div
      style={{
        ...fill,
        overflow: "hidden",
        clipPath:
          revealTo === undefined
            ? undefined
            : `inset(0 ${(100 - revealTo).toFixed(3)}% 0 0)`,
      }}
    >
      <div style={{ ...fill, filter: untreated ? UNTREATED : undefined }}>
        <Media
          src={src}
          muted
          alt=""
          style={{ ...fill, width: "100%", height: "100%", objectFit: "cover" }}
        />
      </div>
      {untreated ? <div style={{ ...fill, background: HAZE }} /> : null}
      {revealTo === undefined ? null : (
        // A faint contact shade on the after side of the edge, so the two layers sit one over the other.
        <div
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            left: `calc(${revealTo.toFixed(3)}% - 24px)`,
            width: 24,
            background:
              "linear-gradient(90deg, rgba(16,18,26,0), rgba(16,18,26,0.07))",
          }}
        />
      )}
      {children}
    </div>
  );
}
