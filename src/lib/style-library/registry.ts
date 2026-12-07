import { eraseStyle, type AnyStyleDefinition } from "./format/style-definition";
import { blurSlideCaptions } from "./entries/captions-blur-slide";
import { karaokeCaptions } from "./entries/captions-karaoke";
import { plainWhiteCaptions } from "./entries/captions-plain-white";
import { beforeAfter } from "./entries/card-before-after";
import { dialCountdown } from "./entries/card-dial-countdown";
import { flipReveal } from "./entries/card-flip-reveal";
import { orbitCarousel } from "./entries/card-orbit-carousel";
import { cardFlyline } from "./entries/card-flyline";
import { hubMap } from "./entries/card-hub-map";
import { funnelMerge } from "./entries/card-funnel-merge";
import { cardStack } from "./entries/card-stack";
import { cardGauge } from "./entries/card-gauge";
import { chipSelect } from "./entries/card-chip-select";
import { listReveal } from "./entries/card-list-reveal";
import { liveLine } from "./entries/card-live-line";
import { scoreSlam } from "./entries/card-score-slam";
import { smokedGlassCard } from "./entries/card-smoked-glass";
import { seriesCover } from "./entries/cover-series";
import { dictationPillHook } from "./entries/hook-dictation-pill";
import { bigFirstWordHook } from "./entries/hook-big-first-word";
import { flyingWordsHook } from "./entries/hook-flying-words";
import { ringWordsHook } from "./entries/hook-ring-words";
import { pillSlotHook } from "./entries/hook-pill-slot";
import { pillSwapHook } from "./entries/hook-pill-swap";
import { markerUnderlineHook } from "./entries/hook-marker-underline";
import { retypeHook } from "./entries/hook-retype";
import { wordRollHook } from "./entries/hook-word-roll";
import { beatWordsHook } from "./entries/hook-beat-words";
import { framedTake } from "./entries/layout-framed";
import { fullFrame } from "./entries/layout-full-frame";
import { lineCarry } from "./entries/overlay-line-carry";
import { mediaBlock } from "./entries/overlay-media";
import { cursorTour } from "./entries/overlay-cursor-tour";
import { cursorCrowd } from "./entries/overlay-cursor-crowd";
import { blinds } from "./entries/overlay-blinds";
import { traceCircle } from "./entries/overlay-trace-circle";
import { explodeView } from "./entries/overlay-explode-view";
import { toggleHero } from "./entries/overlay-toggle-hero";
import { gapDial } from "./entries/overlay-gap-dial";
import { tableToCards } from "./entries/overlay-table-to-cards";
import { gradientShift } from "./entries/overlay-gradient-shift";
import { spaceTour } from "./entries/overlay-space-tour";
import { splitFaceCam } from "./entries/split-face-cam";
import { splitHalfAndHalf } from "./entries/split-half-and-half";
import { splitSideBySide } from "./entries/split-side-by-side";
import { splitSpeakerBelow } from "./entries/split-speaker-below";
import { splitTwoUp } from "./entries/split-two-up";

/** Every first-party building block. Adding one is a folder and a line here. */
export const STYLES: readonly AnyStyleDefinition[] = [
  eraseStyle(plainWhiteCaptions),
  eraseStyle(blurSlideCaptions),
  eraseStyle(karaokeCaptions),
  eraseStyle(flyingWordsHook),
  eraseStyle(ringWordsHook),
  eraseStyle(bigFirstWordHook),
  eraseStyle(dictationPillHook),
  eraseStyle(pillSlotHook),
  eraseStyle(pillSwapHook),
  eraseStyle(markerUnderlineHook),
  eraseStyle(retypeHook),
  eraseStyle(beatWordsHook),
  eraseStyle(wordRollHook),
  eraseStyle(fullFrame),
  eraseStyle(splitSpeakerBelow),
  eraseStyle(splitHalfAndHalf),
  eraseStyle(splitFaceCam),
  eraseStyle(splitTwoUp),
  eraseStyle(splitSideBySide),
  eraseStyle(framedTake),
  eraseStyle(smokedGlassCard),
  eraseStyle(cardStack),
  eraseStyle(cardFlyline),
  eraseStyle(listReveal),
  eraseStyle(beforeAfter),
  eraseStyle(hubMap),
  eraseStyle(funnelMerge),
  eraseStyle(cardGauge),
  eraseStyle(chipSelect),
  eraseStyle(scoreSlam),
  eraseStyle(dialCountdown),
  eraseStyle(flipReveal),
  eraseStyle(liveLine),
  eraseStyle(orbitCarousel),
  eraseStyle(mediaBlock),
  eraseStyle(lineCarry),
  eraseStyle(traceCircle),
  eraseStyle(cursorTour),
  eraseStyle(cursorCrowd),
  eraseStyle(explodeView),
  eraseStyle(toggleHero),
  eraseStyle(gapDial),
  eraseStyle(tableToCards),
  eraseStyle(blinds),
  eraseStyle(seriesCover),
  eraseStyle(gradientShift),
  eraseStyle(spaceTour),
];

const BY_ID = new Map(STYLES.map((style) => [style.id, style]));

export const getStyle = (id: string): AnyStyleDefinition | undefined =>
  BY_ID.get(id);
