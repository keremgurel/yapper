"use client";

import type { CSSProperties } from "react";
import { useStyleMedia } from "../../runtime/style-runtime";

const VIDEO = /\.(mp4|mov|webm|m4v)(\?|#|$)/i;

/** The creator's picture or clip, cropped to fill its box. A clip is silent. */
export function ResultMedia({
  src,
  style,
}: {
  src: string;
  style?: CSSProperties;
}) {
  const { Video, Image } = useStyleMedia();
  const Media = VIDEO.test(src) ? Video : Image;
  return (
    <Media
      src={src}
      muted
      alt=""
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        objectFit: "cover",
        ...style,
      }}
    />
  );
}
