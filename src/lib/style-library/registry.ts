import { eraseStyle, type AnyStyleDefinition } from "./format/style-definition";
import { blurSlideCaptions } from "./entries/captions-blur-slide";
import { plainWhiteCaptions } from "./entries/captions-plain-white";
import { cardStack } from "./entries/card-stack";
import { smokedGlassCard } from "./entries/card-smoked-glass";
import { seriesCover } from "./entries/cover-series";
import { flyingWordsHook } from "./entries/hook-flying-words";
import { framedTake } from "./entries/layout-framed";
import { fullFrame } from "./entries/layout-full-frame";
import { mediaBlock } from "./entries/overlay-media";
import { splitFaceCam } from "./entries/split-face-cam";
import { splitHalfAndHalf } from "./entries/split-half-and-half";
import { splitSideBySide } from "./entries/split-side-by-side";
import { splitSpeakerBelow } from "./entries/split-speaker-below";
import { splitTwoUp } from "./entries/split-two-up";

/** Every first-party building block. Adding one is a folder and a line here. */
export const STYLES: readonly AnyStyleDefinition[] = [
  eraseStyle(plainWhiteCaptions),
  eraseStyle(blurSlideCaptions),
  eraseStyle(flyingWordsHook),
  eraseStyle(fullFrame),
  eraseStyle(splitSpeakerBelow),
  eraseStyle(splitHalfAndHalf),
  eraseStyle(splitFaceCam),
  eraseStyle(splitTwoUp),
  eraseStyle(splitSideBySide),
  eraseStyle(framedTake),
  eraseStyle(smokedGlassCard),
  eraseStyle(cardStack),
  eraseStyle(mediaBlock),
  eraseStyle(seriesCover),
];

const BY_ID = new Map(STYLES.map((style) => [style.id, style]));

export const getStyle = (id: string): AnyStyleDefinition | undefined =>
  BY_ID.get(id);
