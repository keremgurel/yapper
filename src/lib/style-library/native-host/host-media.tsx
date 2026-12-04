import {
  useStyleClock,
  type StyleMedia,
  type StyleMediaProps,
} from "../runtime/style-runtime";
import { isStillSource } from "../runtime/still-source";
import { useLayoutEffect, useRef } from "react";

/**
 * Media for blocks drawn inside the Mac editor's web view. The page has no
 * network, so only sources carried in the value itself (data: URLs) load.
 * The blocks hosted today draw no media; this keeps any that do from
 * breaking while the editor learns to hand over project files.
 */

function HostImage({ src, style, alt = "" }: StyleMediaProps) {
  // This page runs inside the Mac app's web view, not Next.js.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} style={style} alt={alt} />;
}

/** A clip held on the host clock, never playing by itself, so a captured frame is the frame asked for. */
function HostClip({ src, style }: StyleMediaProps) {
  const ref = useRef<HTMLVideoElement>(null);
  const { time } = useStyleClock();
  useLayoutEffect(() => {
    const video = ref.current;
    if (!video || video.readyState < 1) return;
    video.currentTime = video.duration ? time % video.duration : time;
  }, [time]);
  return (
    <video ref={ref} src={src} style={style} muted playsInline preload="auto" />
  );
}

function HostVideo(props: StyleMediaProps) {
  return isStillSource(props.src) ? (
    <HostImage {...props} />
  ) : (
    <HostClip {...props} />
  );
}

export const hostMedia: StyleMedia = { Video: HostVideo, Image: HostImage };
